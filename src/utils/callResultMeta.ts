import type { CallResult } from '../data/types'

// 안심콜 응답 결과 표시 메타 (관리자 로그 / 사용자 이력 공통)
export const RESULT_META: Record<
  CallResult,
  { label: string; cls: string; icon: string; desc: string }
> = {
  good: { label: '양호', cls: 'r-good', icon: '✅', desc: '어르신이 양호하다고 응답' },
  help: { label: '도움요청', cls: 'r-help', icon: '⚠️', desc: '어르신이 도움이 필요하다고 응답' },
  connect: { label: '연결요청', cls: 'r-connect', icon: '🔗', desc: '상담원·지자체 연결 요청' },
  noanswer: { label: '무응답', cls: 'r-noanswer', icon: '🔕', desc: '응답 없음 · 재발송 예정' },
  pending: { label: '응답대기', cls: 'r-pending', icon: '⏳', desc: 'ARS 발신 후 응답 대기 중' },
}
