import { useStore } from './store/useStore'
import PhoneFrame from './components/PhoneFrame'
import Login from './components/Login'
import UserApp from './components/user/UserApp'
import AdminApp from './components/admin/AdminApp'

export default function App() {
  const role = useStore((s) => s.role)

  return (
    <div className="stage">
      <div className="brand-head">
        <h1>
          기후안심<span>ON</span> · Climate Care ON
        </h1>
        <p>기후위기 취약 고령층을 위한 AI 실시간 안심 케어 플랫폼 · 공모전 시연용 데모</p>
      </div>

      <PhoneFrame>
        {role === 'guest' && <Login />}
        {role === 'user' && <UserApp />}
        {role === 'admin' && <AdminApp />}
      </PhoneFrame>
    </div>
  )
}
