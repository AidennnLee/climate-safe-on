import { useState } from 'react'
import { useStore } from '../../store/useStore'
import DashboardScreen from './DashboardScreen'
import PriorityScreen from './PriorityScreen'
import CallLogScreen from './CallLogScreen'
import MembersScreen from './MembersScreen'

type Tab = 'dashboard' | 'priority' | 'logs' | 'members'

const TABS: { key: Tab; label: string; ic: string }[] = [
  { key: 'dashboard', label: '대시보드', ic: '📊' },
  { key: 'priority', label: '우선순위', ic: '🚨' },
  { key: 'logs', label: '안심콜로그', ic: '📞' },
  { key: 'members', label: '회원관리', ic: '👥' },
]

export default function AdminApp() {
  const [tab, setTab] = useState<Tab>('dashboard')
  const logout = useStore((s) => s.logout)

  return (
    <>
      <div className="appbar">
        <div className="appbar__row">
          <div>
            <div className="appbar__title">
              원주시 종합관제 <span className="appbar__role">관리자</span>
            </div>
            <div className="appbar__sub">기후안심ON · 지자체 행정 대시보드</div>
          </div>
          <button className="icon-btn" onClick={logout}>
            로그아웃
          </button>
        </div>
      </div>

      {tab === 'dashboard' && <DashboardScreen />}
      {tab === 'priority' && <PriorityScreen />}
      {tab === 'logs' && <CallLogScreen />}
      {tab === 'members' && <MembersScreen />}

      <nav className="tabbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`tabbar__item${tab === t.key ? ' active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            <span className="ic">{t.ic}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </>
  )
}
