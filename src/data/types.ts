// ============================================================================
// 기후안심ON · 공통 데이터 타입 정의
// ============================================================================

/** 연령대 구간 (질환 통계 기준) */
export type AgeBand =
  | '0-9'
  | '10-19'
  | '20-29'
  | '30-39'
  | '40-49'
  | '50-59'
  | '60-69'
  | '70-79'
  | '80+'

/** 위험 등급 (4단계 신호등) */
export type RiskLevel = 'safe' | 'caution' | 'warning' | 'danger'

/** 예보 기준일 */
export type ForecastDay = 'today' | 'tomorrow' | 'day3'

/** 행정동 정적 데이터 */
export interface Dong {
  /** 행정동명 */
  name: string
  /** 세대수 */
  sedae: number
  /** 총인구(한국인) */
  pop: number
  male: number
  female: number
  /** 65세 이상 고령인구 */
  elderly65: number
  /** 고령인구 비율(%) */
  elderlyRatio: number
  /** 연령구조 기반 질환 가중지수(0~100, 고령일수록 높음) */
  diseaseIndex: number
  /** 이동취약지수(0~1) — 농어촌 교통복지 적용 여부 기반 */
  transportVuln: number
}

/** 쉼터/대피 시설 */
export interface Shelter {
  id: string
  name: string
  lat: number
  lng: number
  type: '무더위쉼터' | '한파쉼터' | '의료기관'
  hours: string
  isOpen: boolean
  dong: string
}

/** 행정동별 일자별 기상 예보 */
export interface WeatherForecast {
  dong: string
  /** today / tomorrow / day3 순서 */
  feelsMax: [number, number, number]
  feelsMin: [number, number, number]
  /** 폭염/한파 특보 발효 여부 */
  alert: [boolean, boolean, boolean]
}

/** 안심콜 응답 결과 */
export type CallResult = 'good' | 'help' | 'connect' | 'noanswer' | 'pending'

/** 안심콜 로그 1건 */
export interface CallLog {
  id: string
  /** HH:MM 표기 */
  time: string
  /** 날짜 라벨(오늘/어제/6.24 등). 미지정 시 '오늘'로 간주 */
  dateLabel?: string
  dong: string
  recipient: string
  /** 발송 당시 AI 위험 점수 */
  score: number
  result: CallResult
  /** AI 자동 판단으로 발신되었는지 */
  aiTriggered: boolean
}

/** 취약계층 등록 회원(관리자 회원관리용) */
export interface Member {
  id: string
  name: string
  dong: string
  age: number
  ageBand: AgeBand
  /** 독거 여부 */
  livesAlone: boolean
  phone: string
  /** 보호자(자녀) 이름 */
  guardian: string
}
