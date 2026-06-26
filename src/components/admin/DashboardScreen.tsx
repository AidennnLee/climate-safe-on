import { useStore } from '../../store/useStore'
import { DONGS } from '../../data/dongs'
import { computeDongRisk, LEVEL_META, scenarioOpts } from '../../utils/riskCalculator'

export default function DashboardScreen() {
  const adminAutoDispatch = useStore((s) => s.adminAutoDispatch)
  const showToast = useStore((s) => s.showToast)
  const logs = useStore((s) => s.logs)
  const scenario = useStore((s) => s.scenario)
  const setScenario = useStore((s) => s.setScenario)

  const scored = DONGS.map((d) => ({
    d,
    risk: computeDongRisk(d.name, 'today', scenarioOpts(scenario)),
  }))
  const count = (lv: string) => scored.filter((s) => s.risk.level === lv).length

  const dangerCount = count('danger')
  const handleDispatch = () => {
    const n = adminAutoDispatch()
    if (n > 0) {
      showToast(`🤖 AI가 위험 행정동 등록 어르신 ${n}명에게 안심콜을 자동 발신했습니다`)
    } else if (dangerCount === 0) {
      showToast('현재 위험 등급 행정동이 없습니다. 🔥 폭염특보로 전환해 보세요')
    } else {
      showToast('신규 발신 대상이 없습니다 (이미 발신 완료)')
    }
  }

  return (
    <div className="screen">
      {/* 기상 시나리오 토글 — 평온할 땐 위험 동이 없고, 폭염특보 시 취약지역부터 위험 발현 */}
      <div className="scenario-toggle">
        <button
          className={`scenario-toggle__btn${scenario === 'normal' ? ' active' : ''}`}
          onClick={() => setScenario('normal')}
        >
          ☀️ 평상시
        </button>
        <button
          className={`scenario-toggle__btn${scenario === 'heatwave' ? ' active danger' : ''}`}
          onClick={() => setScenario('heatwave')}
        >
          🔥 폭염특보
        </button>
      </div>

      <div className="section-title">실시간 종합 현황</div>
      <div className="kpi-row">
        <div className="kpi">
          <b style={{ color: 'var(--lv-danger)' }}>{count('danger')}</b>
          <small>위험 동</small>
        </div>
        <div className="kpi">
          <b style={{ color: 'var(--lv-warning)' }}>{count('warning')}</b>
          <small>경계 동</small>
        </div>
        <div className="kpi">
          <b style={{ color: 'var(--lv-caution)' }}>{count('caution')}</b>
          <small>주의 동</small>
        </div>
        <div className="kpi">
          <b style={{ color: 'var(--c-brand)' }}>{logs.length}</b>
          <small>안심콜</small>
        </div>
      </div>

      <div className="section-title">
        행정동별 AI 위험 점수 · 오늘 {scenario === 'heatwave' ? '(폭염특보)' : '(평상시)'}
      </div>
      <div className="grid-map">
        {scored.map(({ d, risk }) => {
          const m = LEVEL_META[risk.level]
          return (
            <div
              className="grid-cell"
              key={d.name}
              style={{ background: m.color }}
              title={`${d.name} · ${m.label} ${Math.round(risk.score)}점`}
            >
              <span className="grid-cell__name">{d.name}</span>
              <span className="grid-cell__score">{Math.round(risk.score)}</span>
            </div>
          )
        })}
      </div>
      <div className="legend">
        <span><i style={{ background: 'var(--lv-danger)' }} />위험 80+</span>
        <span><i style={{ background: 'var(--lv-warning)' }} />경계 60+</span>
        <span><i style={{ background: 'var(--lv-caution)' }} />주의 40+</span>
        <span><i style={{ background: 'var(--lv-safe)' }} />안전</span>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="ai-note" style={{ marginTop: 0, marginBottom: 12 }}>
          <span className="ai-tag">AI 자동관제</span>
          AI가 행정동별 기후 복합 취약도를 실시간 산출합니다. 위험(80점+) 진입 동의 등록
          어르신에게 안심콜을 자동 발신할 수 있습니다.
        </div>
        <button className="btn btn--danger" onClick={handleDispatch}>
          🤖 AI 자동 안심콜 일괄 발신
        </button>
      </div>

      <p className="demo-flag">※ 점수는 실제 통계 기반 AI 엔진 산출값이며, 기상은 가상 예보 데이터입니다.</p>
    </div>
  )
}
