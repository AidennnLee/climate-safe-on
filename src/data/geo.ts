// ============================================================================
// 행정동 대표 좌표 (가상 평면지도/거리 계산용)
// ----------------------------------------------------------------------------
// ※ 실제 지도 API를 사용하지 않는 데모이므로, 원주시 행정동의 대략적 위치를
//   참고해 구성한 가상 좌표입니다. (공모전 시연용 가공 데이터)
// ============================================================================

export const DONG_COORDS: Record<string, { lat: number; lng: number }> = {
  // 읍·면 (외곽)
  문막읍: { lat: 37.31, lng: 127.815 },
  소초면: { lat: 37.43, lng: 128.005 },
  호저면: { lat: 37.43, lng: 127.905 },
  지정면: { lat: 37.355, lng: 127.87 },
  부론면: { lat: 37.215, lng: 127.77 },
  귀래면: { lat: 37.165, lng: 127.87 },
  흥업면: { lat: 37.27, lng: 127.92 },
  판부면: { lat: 37.29, lng: 128.01 },
  신림면: { lat: 37.18, lng: 128.075 },
  // 동 (도심)
  중앙동: { lat: 37.345, lng: 127.945 },
  원인동: { lat: 37.35, lng: 127.955 },
  개운동: { lat: 37.335, lng: 127.955 },
  명륜1동: { lat: 37.355, lng: 127.96 },
  명륜2동: { lat: 37.36, lng: 127.945 },
  단구동: { lat: 37.33, lng: 127.93 },
  일산동: { lat: 37.345, lng: 127.952 },
  학성동: { lat: 37.355, lng: 127.94 },
  단계동: { lat: 37.35, lng: 127.925 },
  우산동: { lat: 37.365, lng: 127.93 },
  태장1동: { lat: 37.38, lng: 127.935 },
  태장2동: { lat: 37.385, lng: 127.945 },
  봉산동: { lat: 37.365, lng: 127.955 },
  행구동: { lat: 37.355, lng: 127.985 },
  무실동: { lat: 37.33, lng: 127.91 },
  반곡관설동: { lat: 37.305, lng: 127.96 },
}

/** 두 좌표 사이 거리(km) — Haversine */
export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const lat1 = (a.lat * Math.PI) / 180
  const lat2 = (b.lat * Math.PI) / 180
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}
