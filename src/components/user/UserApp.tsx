import { useState } from 'react'
import { useStore } from '../../store/useStore'
import FamilySafetyTab from './FamilySafetyTab'
import ForecastTab from './ForecastTab'
import ShelterMapTab from './ShelterMapTab'
import CallHistoryTab from './CallHistoryTab'

type Tab = 'family' | 'forecast' | 'shelter' | 'history'

const TABS: { key: Tab; label: string; ic: string }[] = [
  { key: 'family', label: '우리 가족', ic: '👨‍👩‍👧' },
  { key: 'forecast', label: '기후 예보', ic: '🌤️' },
  { key: 'shelter', label: '대피 지도', ic: '🗺️' },
  { key: 'history', label: '안심콜 이력', ic: '📞' },
]

function initialTab(): Tab {
  if (typeof window === 'undefined') return 'family'
  const t = new URLSearchParams(window.location.search).get('tab')
  return TABS.some((x) => x.key === t) ? (t as Tab) : 'family'
}

export default function UserApp() {
  const [tab, setTab] = useState<Tab>(initialTab)
  const logout = useStore((s) => s.logout)

  return (
    <>
      <div className="appbar">
        <div className="appbar__row">
          <div>
            <div className="appbar__title">기후안심ON</div>
            <div className="appbar__sub">우리 가족 안심 케어</div>
          </div>
          <button className="icon-btn" onClick={logout}>
            로그아웃
          </button>
        </div>
      </div>

      {tab === 'family' && <FamilySafetyTab onGoShelters={() => setTab('shelter')} />}
      {tab === 'forecast' && <ForecastTab />}
      {tab === 'shelter' && <ShelterMapTab />}
      {tab === 'history' && <CallHistoryTab />}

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
