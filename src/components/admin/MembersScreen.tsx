import { MEMBERS } from '../../data/members'
import { computeMemberRisk, LEVEL_META, scenarioOpts } from '../../utils/riskCalculator'
import { useStore } from '../../store/useStore'

export default function MembersScreen() {
  const scenario = useStore((s) => s.scenario)
  // 위험 점수 높은 순으로 정렬
  const rows = MEMBERS.map((m) => ({
    m,
    risk: computeMemberRisk(m.dong, m.age, 'today', scenarioOpts(scenario)),
  })).sort((a, b) => b.risk.score - a.risk.score)

  const aloneCount = MEMBERS.filter((m) => m.livesAlone).length

  return (
    <div className="screen">
      <div className="section-title">취약계층 회원 관리</div>
      <div className="kpi-row">
        <div className="kpi">
          <b>{MEMBERS.length}</b>
          <small>등록 어르신</small>
        </div>
        <div className="kpi">
          <b style={{ color: 'var(--lv-danger)' }}>{aloneCount}</b>
          <small>독거 가구</small>
        </div>
        <div className="kpi">
          <b style={{ color: 'var(--c-brand)' }}>
            {MEMBERS.filter((m) => m.guardian !== '미등록').length}
          </b>
          <small>보호자 연계</small>
        </div>
      </div>

      <div className="card" style={{ marginTop: 4 }}>
        {rows.map(({ m, risk }) => {
          const meta = LEVEL_META[risk.level]
          return (
            <div className="member-item" key={m.id}>
              <div className="member-av">{m.age >= 80 ? '🧓' : '👵'}</div>
              <div style={{ flex: 1 }}>
                <div className="member-name">
                  {m.name} <span style={{ fontWeight: 400, color: 'var(--c-ink-soft)', fontSize: 11.5 }}>만 {m.age}세</span>
                </div>
                <div className="member-sub">
                  {m.dong} · {m.phone}
                  <br />
                  <span className={`chip ${m.livesAlone ? 'chip--alone' : 'chip--guard'}`}>
                    {m.livesAlone ? '독거' : '동거'}
                  </span>{' '}
                  <span className={`chip ${m.guardian === '미등록' ? 'chip--none' : 'chip--guard'}`}>
                    {m.guardian}
                  </span>
                </div>
              </div>
              <div
                className="level-pill"
                style={{ background: meta.color, fontSize: 11, padding: '4px 9px' }}
              >
                {Math.round(risk.score)}
              </div>
            </div>
          )
        })}
      </div>

      <p className="demo-flag">※ 개인정보 보호를 위한 가상 인물 데이터입니다.</p>
    </div>
  )
}
