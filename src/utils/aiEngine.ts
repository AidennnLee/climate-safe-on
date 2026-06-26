import type { RiskLevel } from '../data/types'
import { LEVEL_META, WEIGHTS, type RiskBreakdown } from './riskCalculator'

// ============================================================================
// AI 안심 케어 판단 엔진
// ----------------------------------------------------------------------------
// 위험 점수(riskCalculator)를 입력으로, 사람이 이해할 수 있는 "판단·설명·조치"를
// 생성하는 레이어. 본 데모에서는 규칙기반 추론 엔진으로 구현하며, 실제 운영 시
// LLM 기반 자연어 생성/판단으로 고도화할 수 있도록 인터페이스를 분리했다.
//
//  핵심 기능
//   1) shouldAutoCall   : AI가 스스로 안심콜 발신을 결정 (위험 등급 진입 시)
//   2) explainRisk      : 어떤 요인이 위험을 끌어올렸는지 근거 설명 생성
//   3) recommendAction  : 보호자/지자체가 취할 다음 행동 추천
//   4) forecastAdvisory : 예보 추세를 읽어 선제 대응 안내 문구 생성
// ============================================================================

/** 위험 등급에 진입(80점+)하면 AI가 자동으로 안심콜을 발신하도록 판단 */
export function shouldAutoCall(risk: RiskBreakdown): boolean {
  return risk.level === 'danger'
}

interface FactorContribution {
  key: keyof typeof WEIGHTS
  label: string
  /** 가중 적용 후 기여 점수 */
  contribution: number
  raw: number
}

const FACTOR_LABEL: Record<keyof typeof WEIGHTS, string> = {
  weather: '기상위험',
  vulnPop: '고령·취약인구',
  transport: '이동취약(교통접근성)',
  disease: '연령대 질환취약',
}

/** 가중 기여도 순으로 위험 요인 분해 */
export function factorContributions(risk: RiskBreakdown): FactorContribution[] {
  const items: FactorContribution[] = [
    { key: 'weather', label: FACTOR_LABEL.weather, raw: risk.weather, contribution: risk.weather * WEIGHTS.weather },
    { key: 'vulnPop', label: FACTOR_LABEL.vulnPop, raw: risk.vulnPop, contribution: risk.vulnPop * WEIGHTS.vulnPop },
    { key: 'transport', label: FACTOR_LABEL.transport, raw: risk.transport, contribution: risk.transport * WEIGHTS.transport },
    { key: 'disease', label: FACTOR_LABEL.disease, raw: risk.disease, contribution: risk.disease * WEIGHTS.disease },
  ]
  return items.sort((a, b) => b.contribution - a.contribution)
}

/** AI 위험 근거 설명 (가장 큰 요인 1~2개를 자연어로) */
export function explainRisk(risk: RiskBreakdown, name: string): string {
  const meta = LEVEL_META[risk.level]
  const [top, second] = factorContributions(risk)
  const driver = `${top.label}`
  const sub = second && second.contribution >= 12 ? `, ${second.label}` : ''

  switch (risk.level) {
    case 'danger':
      return `AI 분석 결과 ${name}님은 현재 '${meta.label}' 단계입니다. ${driver}${sub} 요인이 위험을 크게 끌어올렸습니다. 즉시 안부 확인이 필요합니다.`
    case 'warning':
      return `AI 분석 결과 ${name}님은 '${meta.label}' 단계입니다. ${driver}${sub} 영향으로 위험이 높습니다. 미리 안부를 확인해 주세요.`
    case 'caution':
      return `AI 분석 결과 ${name}님은 '${meta.label}' 단계입니다. ${driver} 요인을 주시하고 있습니다.`
    default:
      return `AI 분석 결과 ${name}님은 '${meta.label}' 단계로 안정적입니다. 특이 위험요인은 감지되지 않았습니다.`
  }
}

/** 응답 결과에 따른 조치 추천 */
export function recommendAction(
  result: 'good' | 'help' | 'connect' | 'noanswer',
): { headline: string; detail: string } {
  switch (result) {
    case 'good':
      return {
        headline: '양호 — 추가 조치 불필요',
        detail: '어르신이 양호 상태로 응답했습니다. AI가 다음 위험 국면까지 자동 모니터링을 계속합니다.',
      }
    case 'help':
      return {
        headline: '도움 필요 — 보호자 직접 개입 권장',
        detail: '어르신이 도움이 필요하다고 응답했습니다. 직접 전화로 상태를 확인하고, 가까운 쉼터 위치를 전송하세요.',
      }
    case 'connect':
      return {
        headline: '연결 요청 — 긴급 연계 진행',
        detail: '어르신이 상담원 연결을 요청했습니다. 지자체 안심센터·119와 연계가 필요한 상황입니다.',
      }
    case 'noanswer':
      return {
        headline: '무응답 — 재발송 예정 / 직접 연락 권장',
        detail: '어르신이 응답하지 않았습니다. AI가 10분 후 안심콜을 재발송합니다. 보호자가 직접 연락해 보시길 권장합니다.',
      }
  }
}

/** 예보 추세를 읽고 선제 대응 안내 (오늘<내일 또는 오늘<3일후로 등급 상승 시) */
export function forecastAdvisory(levels: RiskLevel[]): string | null {
  const order: Record<RiskLevel, number> = { safe: 0, caution: 1, warning: 2, danger: 3 }
  const [today, tomorrow, day3] = levels
  if (order[tomorrow] > order[today]) {
    return '내일부터 기온 급변으로 위험도가 상승할 것으로 예상됩니다. 미리 안부 전화를 드려보세요.'
  }
  if (order[day3] > order[today]) {
    return '모레부터 위험도가 상승할 것으로 예상됩니다. 미리 안부 전화를 드려보세요.'
  }
  return null
}
