import { useStore } from '../../store/useStore'
import { RESULT_META } from '../../utils/callResultMeta'

export default function CallLogScreen() {
  const logs = useStore((s) => s.logs)

  return (
    <div className="screen">
      <div className="section-title">안심콜 실시간 발송 로그</div>
      <p className="hint" style={{ marginTop: 0, marginBottom: 6 }}>
        사용자 앱·AI 자동관제에서 발신된 안심콜이 실시간으로 누적됩니다.
      </p>

      <div className="card">
        {logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '34px 0', color: 'var(--c-ink-soft)', fontSize: 13 }}>
            📭 아직 발송된 안심콜이 없습니다.
            <br />
            <span style={{ fontSize: 11.5 }}>
              사용자 앱의 데모 트리거 또는 대시보드의 AI 일괄 발신을 실행해 보세요.
            </span>
          </div>
        ) : (
          logs.map((l) => {
            const r = RESULT_META[l.result]
            return (
              <div className="log-item" key={l.id}>
                <div className="log-time">
                  {l.dateLabel ?? '오늘'}
                  <br />
                  {l.time}
                </div>
                <div className="log-main">
                  <div className="log-line1">
                    {l.recipient} · {l.dong}
                    {l.aiTriggered && <span className="ai-chip">AI</span>}
                  </div>
                  <div className="log-line2">위험 {Math.round(l.score)}점 감지 · ARS 안심콜 발신</div>
                </div>
                <div className={`log-result ${r.cls}`}>{r.label}</div>
              </div>
            )
          })
        )}
      </div>

      <p className="demo-flag">※ 안심콜은 실제 발신되지 않는 시연용 로그입니다.</p>
    </div>
  )
}
