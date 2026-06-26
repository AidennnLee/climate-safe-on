import type { Dong, RiskLevel, ForecastDay } from '../data/types'
import { getDong } from '../data/dongs'
import { getForecast } from '../data/weatherForecast'
import { personalDiseaseWeight } from '../data/diseaseWeight'

// ============================================================================
// AI 기후 복합 취약도 점수 산출 코어 엔진
// ----------------------------------------------------------------------------
// 관리자 대시보드와 사용자 앱이 공통으로 호출하는 핵심 알고리즘.
//
//   RiskScore = (기상위험도 × 0.4)
//             + (취약인구비율 × 0.3)
//             + (이동취약지수 × 0.2)
//             + (질환가중치   × 0.1)
//
//  모든 변수는 0~100으로 정규화하며, 결과를 4단계 신호등으로 분류한다.
//   위험(danger) 80+   / 빨강
//   경계(warning) 60~79 / 주황
//   주의(caution) 40~59 / 노랑
//   안전(safe)    40미만 / 초록
// ============================================================================

export const WEIGHTS = { weather: 0.4, vulnPop: 0.3, transport: 0.2, disease: 0.1 }

export interface RiskBreakdown {
  /** 기상위험도 0~100 */
  weather: number
  /** 취약인구비율 0~100 */
  vulnPop: number
  /** 이동취약지수 0~100 */
  transport: number
  /** 질환가중치 0~100 */
  disease: number
  /** 잠재 취약도: 4요인 가중합 0~100 (기후위험계수 적용 전) */
  potential: number
  /** 기후위험계수 0~1 */
  factor: number
  /** 종합 점수 0~100 (= 잠재 취약도 × 기후위험계수) */
  score: number
  level: RiskLevel
}

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v))
const round1 = (v: number) => Math.round(v * 10) / 10

// ---- 변수별 정규화 함수 -----------------------------------------------------

/** 기상위험도: 체감온도(폭염/한파)와 특보 발효 여부로 정규화 */
export function normWeather(
  feelsMax: number,
  feelsMin: number,
  alert: boolean,
): number {
  // 폭염: 체감 26도(0점)~38도(100점) — 고령층 기준으로 보수적으로 설정
  const heat = clamp(((feelsMax - 26) / (38 - 26)) * 100)
  // 한파: 체감 2도(0점)~-15도(100점)
  const cold = clamp(((2 - feelsMin) / (2 - -15)) * 100)
  let base = Math.max(heat, cold)
  if (alert) base = clamp(base + 15) // 특보 발효 시 가산
  return round1(base)
}

/**
 * 기후위험계수 (climate activation factor, 0~1)
 *  기상위험도(H)를 √(H/100) 로 변환해 종합점수의 게이트로 사용한다.
 *  날씨가 평온하면(H↓) 계수가 0에 가까워져, 정적 취약요인(고령·이동·질환)이
 *  아무리 높아도 종합 위험으로 발현되지 않는다. (IPCC: 위험 = 위해 × 취약성)
 */
export function climateFactor(weather: number): number {
  return Math.sqrt(clamp(weather) / 100)
}

/** 취약인구비율: 고령인구 비율을 정규화 (45% 이상이면 100) */
export function normVulnPop(elderlyRatio: number): number {
  return round1(clamp((elderlyRatio / 45) * 100))
}

/** 이동취약지수: 0~1 → 0~100 */
export function normTransport(transportVuln: number): number {
  return round1(clamp(transportVuln * 100))
}

/** 질환가중치: 이미 0~100 스케일 */
export function normDisease(diseaseIndex: number): number {
  return round1(clamp(diseaseIndex))
}

// ---- 등급 판정 --------------------------------------------------------------

export function toLevel(score: number): RiskLevel {
  if (score >= 80) return 'danger'
  if (score >= 60) return 'warning'
  if (score >= 40) return 'caution'
  return 'safe'
}

export const LEVEL_META: Record<
  RiskLevel,
  { label: string; color: string; signal: string }
> = {
  danger: { label: '위험', color: '#e5484d', signal: '🔴' },
  warning: { label: '경계', color: '#f76808', signal: '🟠' },
  caution: { label: '주의', color: '#f5d90a', signal: '🟡' },
  safe: { label: '안전', color: '#30a46c', signal: '🟢' },
}

// ---- 종합 계산 --------------------------------------------------------------

function combine(
  weather: number,
  vulnPop: number,
  transport: number,
  disease: number,
): RiskBreakdown {
  // 1) 잠재 취약도 = 4요인 가중합 (기존 명세 공식)
  const potential = round1(
    weather * WEIGHTS.weather +
      vulnPop * WEIGHTS.vulnPop +
      transport * WEIGHTS.transport +
      disease * WEIGHTS.disease,
  )
  // 2) 기후위험계수로 게이트 적용 → 평온한 날씨에는 위험이 발현되지 않음
  const factor = climateFactor(weather)
  const score = round1(potential * factor)
  return {
    weather,
    vulnPop,
    transport,
    disease,
    potential,
    factor: Math.round(factor * 100) / 100,
    score,
    level: toLevel(score),
  }
}

const dayIndex: Record<ForecastDay, 0 | 1 | 2> = {
  today: 0,
  tomorrow: 1,
  day3: 2,
}

export interface RiskOptions {
  /** 기상 시나리오에 따른 체감온도 가산(℃) — 폭염특보 시뮬레이션 등 */
  tempDelta?: number
  /** 특보를 강제 발효 처리 */
  forceAlert?: boolean
  /** 질환가중치를 개인 나이 기반으로 대체(가족 카드용) */
  ageOverride?: number
}

/** 행정동 단위 위험도 (관리자 대시보드 / 예보 탭 공통) */
export function computeDongRisk(
  dongName: string,
  day: ForecastDay = 'today',
  opts: RiskOptions = {},
): RiskBreakdown {
  const dong = getDong(dongName)
  if (!dong) return combine(0, 0, 0, 0)

  const fc = getForecast(dongName)
  const i = dayIndex[day]
  const delta = opts.tempDelta ?? 0

  const weather = fc
    ? normWeather(fc.feelsMax[i] + delta, fc.feelsMin[i] + delta, fc.alert[i] || !!opts.forceAlert)
    : 0

  const vulnPop = normVulnPop(dong.elderlyRatio)
  const transport = normTransport(dong.transportVuln)
  const disease =
    opts.ageOverride != null
      ? normDisease(personalDiseaseWeight(opts.ageOverride))
      : normDisease(dong.diseaseIndex)

  return combine(weather, vulnPop, transport, disease)
}

/** 개인(가족 구성원) 단위 위험도 — 질환가중치를 본인 연령으로 계산 */
export function computeMemberRisk(
  dongName: string,
  age: number,
  day: ForecastDay = 'today',
  opts: Omit<RiskOptions, 'ageOverride'> = {},
): RiskBreakdown {
  return computeDongRisk(dongName, day, { ...opts, ageOverride: age })
}

/** 전체 행정동을 오늘 기준 점수 내림차순으로 정렬 (보호 우선순위) */
export function rankDongsByRisk(
  dongs: Dong[],
  day: ForecastDay = 'today',
  opts: RiskOptions = {},
): { dong: Dong; risk: RiskBreakdown }[] {
  return dongs
    .map((dong) => ({ dong, risk: computeDongRisk(dong.name, day, opts) }))
    .sort((a, b) => b.risk.score - a.risk.score)
}

// ---- 기상 시나리오 ----------------------------------------------------------

export type WeatherScenario = 'normal' | 'heatwave'

/** 폭염특보 시 체감온도 가산(℃) */
export const HEAT_DELTA = 6

/** 시나리오 → 위험 계산 옵션 */
export function scenarioOpts(scenario: WeatherScenario): RiskOptions {
  return scenario === 'heatwave'
    ? { tempDelta: HEAT_DELTA, forceAlert: true }
    : {}
}
