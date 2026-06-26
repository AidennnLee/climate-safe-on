import { LEVEL_META, type RiskBreakdown } from '../utils/riskCalculator'
import { factorContributions } from '../utils/aiEngine'

/** 등급 알약 (위험/경계/주의/안전) */
export function LevelPill({ risk, large }: { risk: RiskBreakdown; large?: boolean }) {
  const m = LEVEL_META[risk.level]
  return (
    <span
      className={`level-pill${large ? ' level-pill--lg' : ''}`}
      style={{ background: m.color }}
    >
      {m.signal} {m.label}
    </span>
  )
}

/** 점수 원형 배지 */
export function ScoreRing({ risk }: { risk: RiskBreakdown }) {
  const m = LEVEL_META[risk.level]
  return (
    <div className="score-ring" style={{ background: m.color }}>
      <b>{Math.round(risk.score)}</b>
      <small>점</small>
    </div>
  )
}

/** AI 위험 요인 분해 막대그래프 */
export function FactorBars({ risk }: { risk: RiskBreakdown }) {
  const factors = factorContributions(risk)
  const colorFor = (raw: number) =>
    raw >= 75 ? 'var(--lv-danger)' : raw >= 50 ? 'var(--lv-warning)' : raw >= 30 ? 'var(--lv-caution)' : 'var(--lv-safe)'
  return (
    <div className="factors">
      {factors.map((f) => (
        <div className="factor" key={f.key}>
          <span className="factor__label">{f.label}</span>
          <span className="factor__track">
            <span
              className="factor__fill"
              style={{ width: `${f.raw}%`, background: colorFor(f.raw) }}
            />
          </span>
          <span className="factor__val">{Math.round(f.raw)}</span>
        </div>
      ))}
    </div>
  )
}
