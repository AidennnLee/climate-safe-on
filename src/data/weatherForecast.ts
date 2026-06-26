import type { WeatherForecast } from './types'
import { DONGS } from './dongs'

// ============================================================================
// 행정동별 단기예보 (오늘 / 내일 / 3일후 체감온도·특보)
// ----------------------------------------------------------------------------
// ※ 기상청 단기예보 API 연동을 가정한 가상 데이터입니다. 실제 연동 시 이 모듈을
//   API 호출 결과로 교체합니다. (공모전 시연용 가공 데이터)
//
// [시나리오] 초여름 평년 수준에서 출발해, 3일 후 폭염이 도래하는 예보 추세를 가정.
//   - 오늘: 평년 수준(대체로 평온) → 위험 행정동 없음(정상 상태)
//   - 3일 후: 체감온도 상승으로 폭염특보 도래 → 취약 지역부터 위험 발현
//   외곽 읍·면 지역일수록 체감온도가 다소 높게 형성되는 상황을 가정.
//   (deterministic 생성: 동일 입력에 항상 동일 결과)
// ============================================================================

function buildForecast(): WeatherForecast[] {
  return DONGS.map((d, i) => {
    // 외곽(이동취약 높은) 지역일수록 체감온도 가산, 행정동별 미세 편차 부여
    const ruralBoost = d.transportVuln * 2.0
    const jitter = ((i * 37) % 11) * 0.15 // 0 ~ 1.5 사이 결정적 편차
    const baseMax = 29.0 + ruralBoost + jitter

    const todayMax = Math.round(baseMax * 10) / 10
    const tomorrowMax = Math.round((baseMax + 2.5) * 10) / 10
    const day3Max = Math.round((baseMax + 5.0) * 10) / 10

    const baseMin = 22.0 + jitter * 0.4
    const feelsMin: [number, number, number] = [
      Math.round(baseMin * 10) / 10,
      Math.round((baseMin + 1.2) * 10) / 10,
      Math.round((baseMin + 2.2) * 10) / 10,
    ]

    // 체감 최고 33도 이상이면 폭염주의보 발효로 가정 (기상청 기준)
    const alert: [boolean, boolean, boolean] = [
      todayMax >= 33,
      tomorrowMax >= 33,
      day3Max >= 33,
    ]

    return {
      dong: d.name,
      feelsMax: [todayMax, tomorrowMax, day3Max],
      feelsMin,
      alert,
    }
  })
}

export const WEATHER_FORECAST: WeatherForecast[] = buildForecast()

export const getForecast = (dong: string): WeatherForecast | undefined =>
  WEATHER_FORECAST.find((w) => w.dong === dong)
