import type { Dong } from './types'

// ============================================================================
// 원주시 행정동(25개) 정적 데이터
// ----------------------------------------------------------------------------
// [데이터 출처 및 가공 방식]
//  - sedae/pop/male/female : 원주시 "읍면동별 세대 및 인구" 통계 (data/population.xlsx, 시트1) 실제값
//  - elderly65/elderlyRatio: 원주시 "읍면동별·성별·연령별(각세) 인구" 통계 (data/population.xlsx, 시트2)에서
//                            65세 이상 인구를 합산하여 산출한 실제 파생값
//  - diseaseIndex          : 각 행정동의 실제 연령구조에 질병관리청 온열/한랭질환 연령대별 발생 통계로
//                            도출한 가중치를 적용해 계산한 "연령구조 기반 질환 가중지수"(0~100)
//  - transportVuln         : 농어촌 교통복지(누리버스/부름버스/희망택시) 적용 여부 기반 이동취약지수(0~1)
//                            법적 근거: 농어업인의 삶의 질 향상 및 농어촌지역 개발촉진에 관한 특별법 제35조의2
//
//  ※ 인구·고령자 수치는 실제 통계 기반이나, 본 서비스는 공모전 시연용 데모이며
//    diseaseIndex/transportVuln 가중치 설계는 시연을 위한 가정값을 포함합니다.
// ============================================================================

export const DONGS: Dong[] = [
  { name: '문막읍', sedae: 8907, pop: 17995, male: 9437, female: 8558, elderly65: 4467, elderlyRatio: 26.3, diseaseIndex: 51.8, transportVuln: 1.0 },
  { name: '소초면', sedae: 4423, pop: 7987, male: 4292, female: 3695, elderly65: 2886, elderlyRatio: 36.6, diseaseIndex: 58.0, transportVuln: 1.0 },
  { name: '호저면', sedae: 1774, pop: 3283, male: 1750, female: 1533, elderly65: 1503, elderlyRatio: 46.6, diseaseIndex: 64.2, transportVuln: 1.0 },
  { name: '지정면', sedae: 13612, pop: 33313, male: 16392, female: 16921, elderly65: 3249, elderlyRatio: 9.9, diseaseIndex: 37.2, transportVuln: 1.0 },
  { name: '부론면', sedae: 1292, pop: 2150, male: 1133, female: 1017, elderly65: 1150, elderlyRatio: 54.8, diseaseIndex: 68.0, transportVuln: 1.0 },
  { name: '귀래면', sedae: 1206, pop: 2043, male: 1051, female: 992, elderly65: 1044, elderlyRatio: 51.4, diseaseIndex: 67.4, transportVuln: 1.0 },
  { name: '흥업면', sedae: 5522, pop: 10678, male: 5639, female: 5039, elderly65: 2527, elderlyRatio: 26.7, diseaseIndex: 51.0, transportVuln: 1.0 },
  { name: '판부면', sedae: 4013, pop: 7497, male: 3946, female: 3551, elderly65: 1536, elderlyRatio: 20.7, diseaseIndex: 48.5, transportVuln: 1.0 },
  { name: '신림면', sedae: 2038, pop: 3582, male: 1888, female: 1694, elderly65: 1730, elderlyRatio: 49.1, diseaseIndex: 66.6, transportVuln: 1.0 },
  { name: '중앙동', sedae: 1406, pop: 2141, male: 1127, female: 1014, elderly65: 984, elderlyRatio: 47.1, diseaseIndex: 65.5, transportVuln: 0.1 },
  { name: '원인동', sedae: 2095, pop: 3671, male: 1740, female: 1931, elderly65: 1109, elderlyRatio: 30.4, diseaseIndex: 54.0, transportVuln: 0.1 },
  { name: '개운동', sedae: 5788, pop: 11777, male: 5651, female: 6126, elderly65: 3305, elderlyRatio: 28.2, diseaseIndex: 52.7, transportVuln: 0.1 },
  { name: '명륜1동', sedae: 3643, pop: 7610, male: 3593, female: 4017, elderly65: 2342, elderlyRatio: 31.0, diseaseIndex: 54.3, transportVuln: 0.1 },
  { name: '명륜2동', sedae: 8956, pop: 18051, male: 8776, female: 9275, elderly65: 3828, elderlyRatio: 21.4, diseaseIndex: 47.6, transportVuln: 0.1 },
  { name: '단구동', sedae: 19854, pop: 41449, male: 20167, female: 21282, elderly65: 6971, elderlyRatio: 16.9, diseaseIndex: 45.2, transportVuln: 0.1 },
  { name: '일산동', sedae: 4638, pop: 8232, male: 3899, female: 4333, elderly65: 2284, elderlyRatio: 28.3, diseaseIndex: 50.9, transportVuln: 0.1 },
  { name: '학성동', sedae: 2292, pop: 4134, male: 2000, female: 2134, elderly65: 1517, elderlyRatio: 37.0, diseaseIndex: 58.3, transportVuln: 0.1 },
  { name: '단계동', sedae: 13033, pop: 27003, male: 13042, female: 13961, elderly65: 5258, elderlyRatio: 19.6, diseaseIndex: 46.6, transportVuln: 0.1 },
  { name: '우산동', sedae: 6715, pop: 13692, male: 7398, female: 6294, elderly65: 2759, elderlyRatio: 21.4, diseaseIndex: 47.4, transportVuln: 0.1 },
  { name: '태장1동', sedae: 6333, pop: 12556, male: 6241, female: 6315, elderly65: 2738, elderlyRatio: 21.9, diseaseIndex: 47.4, transportVuln: 0.5 },
  { name: '태장2동', sedae: 11910, pop: 24700, male: 12378, female: 12322, elderly65: 5526, elderlyRatio: 22.6, diseaseIndex: 48.9, transportVuln: 0.5 },
  { name: '봉산동', sedae: 3772, pop: 7128, male: 3507, female: 3621, elderly65: 2583, elderlyRatio: 36.6, diseaseIndex: 58.2, transportVuln: 0.5 },
  { name: '행구동', sedae: 3614, pop: 8517, male: 4188, female: 4329, elderly65: 1894, elderlyRatio: 22.3, diseaseIndex: 48.7, transportVuln: 0.5 },
  { name: '무실동', sedae: 17179, pop: 38765, male: 18979, female: 19786, elderly65: 5204, elderlyRatio: 13.5, diseaseIndex: 41.2, transportVuln: 0.1 },
  { name: '반곡관설동', sedae: 22150, pop: 50949, male: 24820, female: 26129, elderly65: 5088, elderlyRatio: 10.0, diseaseIndex: 39.2, transportVuln: 0.5 },
]

/** 행정동명으로 조회 */
export const getDong = (name: string): Dong | undefined =>
  DONGS.find((d) => d.name === name)

/** 행정동명 → 인덱스 (그리드 배치 등에 사용) */
export const DONG_NAMES = DONGS.map((d) => d.name)
