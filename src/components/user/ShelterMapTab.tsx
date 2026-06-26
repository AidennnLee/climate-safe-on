import { useStore } from '../../store/useStore'
import { SHELTERS } from '../../data/shelters'
import { DONG_COORDS, distanceKm } from '../../data/geo'

const TYPE_ICON: Record<string, string> = {
  무더위쉼터: '🌡️',
  한파쉼터: '❄️',
  의료기관: '🏥',
}
const TYPE_BG: Record<string, string> = {
  무더위쉼터: '#fff1e6',
  한파쉼터: '#e8f1ff',
  의료기관: '#fdeaea',
}

export default function ShelterMapTab() {
  const family = useStore((s) => s.family)
  const showToast = useStore((s) => s.showToast)
  const home = DONG_COORDS[family.dong]

  const nearest = SHELTERS.map((s) => ({ ...s, dist: distanceKm(home, s) }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, 4)

  // 평면 좌표 투영 (home + 표시 쉼터 기준 바운딩)
  const pts = [home, ...nearest]
  const lats = pts.map((p) => p.lat)
  const lngs = pts.map((p) => p.lng)
  const minLat = Math.min(...lats), maxLat = Math.max(...lats)
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs)
  const project = (lat: number, lng: number) => {
    const x = maxLng === minLng ? 50 : 12 + ((lng - minLng) / (maxLng - minLng)) * 76
    const y = maxLat === minLat ? 50 : 12 + ((maxLat - lat) / (maxLat - minLat)) * 76
    return { left: `${x}%`, top: `${y}%` }
  }

  return (
    <div className="screen">
      <div className="section-title">{family.dong} 인근 안심 대피 시설</div>

      {/* 가상 평면 지도 */}
      <div className="map-pane">
        <div className="pin pin--home" style={project(home.lat, home.lng)}>
          <span className="pin__dot" style={{ background: '#1a2233' }}>
            <span>🏠</span>
          </span>
          <span className="pin__label">어머니 댁</span>
        </div>
        {nearest.map((s) => {
          const color = s.isOpen ? '#2f6bff' : '#9aa7bd'
          return (
            <div className="pin" key={s.id} style={project(s.lat, s.lng)}>
              <span className="pin__dot" style={{ background: color }}>
                <span>{TYPE_ICON[s.type]}</span>
              </span>
              <span className="pin__label">{s.dist.toFixed(1)}km</span>
            </div>
          )
        })}
      </div>
      <p className="hint">
        실제 지도 API 없이 가상 좌표를 평면에 투영한 데모입니다. 어머니 댁 기준 가까운 시설
        순으로 표시합니다.
      </p>

      {/* 시설 리스트 */}
      <div className="card" style={{ marginTop: 14 }}>
        {nearest.map((s) => (
          <div className="shelter-item" key={s.id}>
            <div className="shelter-ic" style={{ background: TYPE_BG[s.type] }}>
              {TYPE_ICON[s.type]}
            </div>
            <div style={{ flex: 1 }}>
              <div className="shelter-name">{s.name}</div>
              <div className="shelter-meta">
                <span className="tag tag--type">{s.type}</span>
                <span className={`tag ${s.isOpen ? 'tag--open' : 'tag--closed'}`}>
                  {s.isOpen ? '운영중' : '마감'}
                </span>
                {s.dist.toFixed(1)}km · {s.hours}
              </div>
            </div>
            <button
              className="send-btn"
              onClick={() => showToast(`💬 '${s.name}' 위치를 전송했습니다 (전송 완료)`)}
            >
              위치 전송
            </button>
          </div>
        ))}
      </div>

      <p className="demo-flag">
        ※ 행안부 무더위·한파쉼터 지정현황 형식을 참고한 가상 시설 데이터입니다.
      </p>
    </div>
  )
}
