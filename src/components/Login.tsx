import { useStore } from '../store/useStore'

/** 역할 선택 로그인 — 같은 앱에서 일반 사용자/관리자 뷰가 갈린다. */
export default function Login() {
  const login = useStore((s) => s.login)

  return (
    <div className="login">
      <div className="login__logo">🛡️</div>
      <h1 className="login__title">
        기후안심<span>ON</span>
      </h1>
      <p className="login__desc">
        기후위기 취약 어르신을 지키는
        <br />
        AI 실시간 안심 케어 플랫폼
      </p>

      <div className="login__roles">
        <button className="role-card" onClick={() => login('user')}>
          <span className="role-card__ic">👨‍👩‍👧</span>
          <span>
            <span className="role-card__t">일반 사용자 (자녀)</span>
            <span className="role-card__d">멀리 사는 부모님 안심 케어</span>
          </span>
          <span className="role-card__arrow">›</span>
        </button>

        <button className="role-card" onClick={() => login('admin')}>
          <span className="role-card__ic">🏛️</span>
          <span>
            <span className="role-card__t">관리자 (지자체)</span>
            <span className="role-card__d">원주시 행정동 종합 관제</span>
          </span>
          <span className="role-card__arrow">›</span>
        </button>
      </div>

      <p className="login__foot">
        ※ 공모전 시연용 데모입니다. 모든 데이터는 실제 통계를 가공한
        <br />
        가상 데이터이며, 안심콜은 실제 발신되지 않습니다.
      </p>
    </div>
  )
}
