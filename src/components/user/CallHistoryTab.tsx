import { useStore } from '../../store/useStore'
import { RESULT_META } from '../../utils/callResultMeta'

export default function CallHistoryTab() {
  const family = useStore((s) => s.family)
  const logs = useStore((s) => s.logs)
  const showToast = useStore((s) => s.showToast)

  // 우리 가족(어머니)에게 발송된 안심콜만 필터
  const myLogs = logs.filter((l) => l.recipient === family.name)

  const total = myLogs.length
  const helpCount = myLogs.filter((l) => l.result === 'help' || l.result === 'connect').length
  const noAnswer = myLogs.filter((l) => l.result === 'noanswer').length

  return (
    <div className="screen">
      <div className="section-title">{family.name}님 안심콜 이력</div>

      <div className="kpi-row">
        <div className="kpi">
          <b style={{ color: 'var(--c-brand)' }}>{total}</b>
          <small>총 발송</small>
        </div>
        <div className="kpi">
          <b style={{ color: 'var(--lv-warning)' }}>{helpCount}</b>
          <small>도움·연결</small>
        </div>
        <div className="kpi">
          <b style={{ color: 'var(--lv-danger)' }}>{noAnswer}</b>
          <small>무응답</small>
        </div>
      </div>

      <p className="hint" style={{ marginTop: 4, marginBottom: 6 }}>
        AI가 위험을 감지해 어머니께 발신한 안심콜과 응답 결과입니다.
      </p>

      <div className="card">
        {myLogs.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '34px 0',
              color: 'var(--c-ink-soft)',
              fontSize: 13,
            }}
          >
            📭 아직 발송된 안심콜이 없습니다.
            <br />
            <span style={{ fontSize: 11.5 }}>위험 등급 진입 시 AI가 자동으로 안심콜을 발신합니다.</span>
          </div>
        ) : (
          myLogs.map((l) => {
            const r = RESULT_META[l.result]
            return (
              <div className="history-item" key={l.id}>
                <div className={`history-ic ${r.cls}`}>{r.icon}</div>
                <div style={{ flex: 1 }}>
                  <div className="history-top">
                    <span className="history-date">
                      {(l.dateLabel ?? '오늘')} {l.time}
                    </span>
                    {l.aiTriggered && <span className="ai-chip">AI 자동발신</span>}
                  </div>
                  <div className="history-desc">
                    위험 {Math.round(l.score)}점 감지 · {r.desc}
                  </div>
                  {(l.result === 'help' || l.result === 'connect' || l.result === 'noanswer') && (
                    <button
                      className="history-action"
                      onClick={() => showToast('📞 어머니께 전화 연결 중…')}
                    >
                      📞 지금 전화하기
                    </button>
                  )}
                </div>
                <div className={`log-result ${r.cls}`}>{r.label}</div>
              </div>
            )
          })
        )}
      </div>

      <p className="demo-flag">※ 안심콜은 실제 발신되지 않는 시연용 이력입니다.</p>
    </div>
  )
}
