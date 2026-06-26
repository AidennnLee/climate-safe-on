import { useStore } from '../../store/useStore'
import type { ForecastDay } from '../../data/types'
import { computeMemberRisk, LEVEL_META, scenarioOpts, HEAT_DELTA } from '../../utils/riskCalculator'
import { forecastAdvisory } from '../../utils/aiEngine'
import { getForecast } from '../../data/weatherForecast'

const DAYS: { key: ForecastDay; label: string; idx: 0 | 1 | 2 }[] = [
  { key: 'today', label: '오늘', idx: 0 },
  { key: 'tomorrow', label: '내일', idx: 1 },
  { key: 'day3', label: '3일 후', idx: 2 },
]

export default function ForecastTab() {
  const family = useStore((s) => s.family)
  const scenario = useStore((s) => s.scenario)
  const fc = getForecast(family.dong)

  const risks = DAYS.map((d) =>
    computeMemberRisk(family.dong, family.age, d.key, scenarioOpts(scenario)),
  )
  const advisory = forecastAdvisory(risks.map((r) => r.level))

  return (
    <div className="screen">
      <div className="section-title">
        {family.name}님 거주지 · {family.dong}
      </div>

      {advisory && (
        <div className="banner banner--sent" style={{ marginTop: 0 }}>
          <span className="banner__icon">🤖</span>
          <div>
            <b>AI 선제 안내</b>
            <br />
            {advisory}
          </div>
        </div>
      )}

      <div className="section-title">기후 위험 예보</div>
      <div className="forecast-grid">
        {DAYS.map((d, i) => {
          const risk = risks[i]
          const m = LEVEL_META[risk.level]
          return (
            <div className="fc-card" key={d.key} style={{ background: m.color }}>
              <div className="fc-card__day">{d.label}</div>
              <div className="fc-card__sig">{m.signal}</div>
              <div className="fc-card__info">
                <div className="fc-card__lv">
                  {m.label} · {Math.round(risk.score)}점
                </div>
                <div className="fc-card__temp">
                  {fc
                    ? (() => {
                        const dt = scenario === 'heatwave' ? HEAT_DELTA : 0
                        return `체감 최고 ${(fc.feelsMax[d.idx] + dt).toFixed(1)}° / 최저 ${(fc.feelsMin[d.idx] + dt).toFixed(1)}°`
                      })()
                    : '예보 없음'}
                </div>
              </div>
              {fc?.alert[d.idx] && <span className="fc-card__badge">폭염특보</span>}
            </div>
          )
        })}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="ai-note" style={{ marginTop: 0 }}>
          <span className="ai-tag">AI 해설</span>
          AI가 기상청 단기예보·고령인구·이동취약·질환취약을 종합해 거주지의 향후 3일 기후
          위험을 신호등으로 예측합니다. 등급이 상승하는 날에는 미리 안부를 확인하세요.
        </div>
      </div>

      <p className="demo-flag">※ 예보 수치는 기상청 단기예보 API 연동을 가정한 가상 데이터입니다.</p>
    </div>
  )
}
