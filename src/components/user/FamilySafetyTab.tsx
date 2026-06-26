import { useStore } from '../../store/useStore'
import { computeMemberRisk, LEVEL_META, scenarioOpts } from '../../utils/riskCalculator'
import { explainRisk, recommendAction } from '../../utils/aiEngine'
import { LevelPill, ScoreRing, FactorBars } from '../RiskUI'

export default function FamilySafetyTab({ onGoShelters }: { onGoShelters: () => void }) {
  const family = useStore((s) => s.family)
  const scenario = useStore((s) => s.scenario)
  const call = useStore((s) => s.familyCall)
  const trigger = useStore((s) => s.triggerEmergency)
  const respond = useStore((s) => s.respondCall)
  const reset = useStore((s) => s.resetFamilyDemo)
  const showToast = useStore((s) => s.showToast)

  const risk = computeMemberRisk(family.dong, family.age, 'today', scenarioOpts(scenario))
  const responded = call.status === 'responded'
  const result = call.result

  return (
    <div className="screen">
      {/* ── 가족 카드 ─────────────────────────────── */}
      <div className="section-title">우리 가족</div>
      <div className="card family-card">
        <div className="family-card__top">
          <div className="avatar">👵</div>
          <div>
            <div className="family-card__name">{family.name}</div>
            <div className="family-card__meta">
              어머니 · {family.dong} · 만 {family.age}세{family.livesAlone ? ' · 독거' : ''}
            </div>
          </div>
          <ScoreRing risk={risk} />
        </div>

        <div style={{ marginTop: 12 }}>
          <LevelPill risk={risk} large />
        </div>

        {/* AI 분석 설명 */}
        <div className="ai-note">
          <span className="ai-tag">AI 분석</span>
          {explainRisk(risk, family.name)}
        </div>

        <FactorBars risk={risk} />
      </div>

      {/* ── 안심콜 상태/조치 ──────────────────────── */}
      {call.status === 'idle' && (
        <>
          <button className="btn btn--danger" style={{ marginTop: 14 }} onClick={trigger}>
            ⚡ 위험 상황 강제 발생시키기 (데모)
          </button>
          <p className="hint">
            버튼을 누르면 어머니 거주지에 폭염특보 상황을 시뮬레이션합니다. AI가 위험 등급
            진입을 감지하면 <b>스스로 안심콜을 발신</b>합니다.
          </p>
        </>
      )}

      {/* 안심콜 발송됨 → ARS 응답 대기 */}
      {call.status === 'sent' && (
        <>
          <div className="banner banner--sent">
            <span className="banner__icon">📞</span>
            <div>
              <b>안심콜 자동 발송됨</b>
              <span className="ai-chip">AI 자동발신</span>
              <br />
              위험 점수 {Math.round(risk.score)}점({LEVEL_META[risk.level].label}) 감지 →{' '}
              {family.name}님께 ARS 안심콜을 발신했습니다. 응답을 기다리는 중…
            </div>
          </div>

          <div className="card ars">
            <div className="ars__head">📟 어머니의 ARS 응답 (데모 — 버튼으로 선택)</div>
            <button className="ars__opt" onClick={() => respond('good')}>
              <span className="ars__num">1</span>
              <span className="ars__txt">
                <b>양호합니다</b>
                <span>괜찮아요, 도움이 필요 없어요</span>
              </span>
            </button>
            <button className="ars__opt" onClick={() => respond('help')}>
              <span className="ars__num">2</span>
              <span className="ars__txt">
                <b>도움이 필요해요</b>
                <span>몸이 힘들어요, 확인이 필요해요</span>
              </span>
            </button>
            <button className="ars__opt" onClick={() => respond('connect')}>
              <span className="ars__num">3</span>
              <span className="ars__txt">
                <b>상담원 연결 요청</b>
                <span>지자체 안심센터로 연결해 주세요</span>
              </span>
            </button>
            <button className="ars__opt" onClick={() => respond('noanswer')}>
              <span className="ars__num ars__num--mute">✕</span>
              <span className="ars__txt">
                <b>무응답</b>
                <span>전화를 받지 않음</span>
              </span>
            </button>
          </div>
        </>
      )}

      {/* 응답 결과별 조치 */}
      {responded && result && result !== 'pending' && (
        <>
          <ResultBanner result={result} />

          {result === 'help' && (
            <div className="btn-row">
              <button
                className="btn btn--primary"
                onClick={() => showToast('📞 어머니께 전화 연결 중…')}
              >
                📞 직접 전화하기
              </button>
              <button
                className="btn btn--outline"
                onClick={() => {
                  showToast('💬 가까운 쉼터 위치를 카톡으로 전송했습니다')
                  onGoShelters()
                }}
              >
                📍 쉼터 위치 전송
              </button>
            </div>
          )}

          {result === 'connect' && (
            <div className="btn-row">
              <button
                className="btn btn--primary"
                onClick={() => showToast('🏛️ 원주시 안심센터로 연계 요청을 보냈습니다')}
              >
                🏛️ 지자체 안심센터 연계
              </button>
              <button
                className="btn btn--danger"
                onClick={() => showToast('🚑 119 상황실로 연결 중…')}
              >
                🚑 119 연결
              </button>
            </div>
          )}

          {result === 'noanswer' && (
            <button
              className="btn btn--primary"
              style={{ marginTop: 12 }}
              onClick={() => showToast('📞 어머니께 전화 연결 중…')}
            >
              📞 지금 직접 전화하기
            </button>
          )}

          <button className="btn btn--ghost" style={{ marginTop: 12 }} onClick={reset}>
            ↺ 데모 다시 시작
          </button>
        </>
      )}

      <p className="demo-flag">
        ※ 시연용: 안심콜은 실제 발신되지 않으며, 응답은 데모를 위해 사용자가 선택합니다.
      </p>
    </div>
  )
}

function ResultBanner({ result }: { result: 'good' | 'help' | 'connect' | 'noanswer' }) {
  const { headline, detail } = recommendAction(result)
  const icon = { good: '✅', help: '⚠️', connect: '🔗', noanswer: '🔕' }[result]
  return (
    <div className={`banner banner--${result}`}>
      <span className="banner__icon">{icon}</span>
      <div>
        <b>{headline}</b>
        <br />
        {detail}
      </div>
    </div>
  )
}
