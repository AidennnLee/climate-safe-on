import { DONGS } from '../../data/dongs'
import { rankDongsByRisk, LEVEL_META, scenarioOpts } from '../../utils/riskCalculator'
import { MEMBERS } from '../../data/members'
import { useStore } from '../../store/useStore'

export default function PriorityScreen() {
  const scenario = useStore((s) => s.scenario)
  const ranked = rankDongsByRisk(DONGS, 'today', scenarioOpts(scenario)).slice(0, 10)

  const aloneCountByDong = (dong: string) =>
    MEMBERS.filter((m) => m.dong === dong && m.livesAlone).length

  return (
    <div className="screen">
      <div className="section-title">보호 우선순위 TOP 10 (오늘)</div>
      <p className="hint" style={{ marginTop: 0, marginBottom: 6 }}>
        AI 위험 점수가 높아 집중 모니터링·구호물품 우선 배송이 필요한 행정동입니다.
      </p>

      <div className="card">
        {ranked.map(({ dong, risk }, i) => {
          const m = LEVEL_META[risk.level]
          const alone = aloneCountByDong(dong.name)
          return (
            <div className="rank-item" key={dong.name}>
              <div className={`rank-num${i < 3 ? ' rank-num--top' : ''}`}>{i + 1}</div>
              <div className="rank-main">
                <div className="rank-name">
                  {dong.name}{' '}
                  <span className="level-pill" style={{ background: m.color, fontSize: 10, padding: '2px 7px' }}>
                    {m.label}
                  </span>
                </div>
                <div className="rank-sub">
                  고령 {dong.elderlyRatio}% · 독거 등록 {alone}가구 · 이동취약{' '}
                  {Math.round(dong.transportVuln * 100)}
                </div>
              </div>
              <div className="rank-score" style={{ color: m.color }}>
                {Math.round(risk.score)}
              </div>
            </div>
          )
        })}
      </div>

      <p className="demo-flag">※ 고령·독거 수치는 실제 인구통계 기반 파생값입니다.</p>
    </div>
  )
}
