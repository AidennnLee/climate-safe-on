import type { Member } from './types'
import { ageToBand } from './diseaseWeight'

// ============================================================================
// 취약계층 등록 회원 (관리자 회원관리 / 안심콜 대상)
// ----------------------------------------------------------------------------
// ※ 개인정보 보호를 위한 가상 인물입니다. (공모전 시연용 가공 데이터)
//   M01(김순자, 흥업면)은 일반 사용자 앱의 "우리 가족(어머니)"와 동일 인물로 연동됩니다.
// ============================================================================

interface RawMember {
  id: string
  name: string
  dong: string
  age: number
  livesAlone: boolean
  phone: string
  guardian: string
}

const RAW: RawMember[] = [
  { id: 'M01', name: '김순자', dong: '흥업면', age: 78, livesAlone: true, phone: '010-1234-0001', guardian: '이정훈(자녀)' },
  { id: 'M02', name: '박옥분', dong: '귀래면', age: 82, livesAlone: true, phone: '010-1234-0002', guardian: '박서연(자녀)' },
  { id: 'M03', name: '최복례', dong: '호저면', age: 75, livesAlone: true, phone: '010-1234-0003', guardian: '미등록' },
  { id: 'M04', name: '정말순', dong: '신림면', age: 88, livesAlone: true, phone: '010-1234-0004', guardian: '정현우(자녀)' },
  { id: 'M05', name: '한삼식', dong: '소초면', age: 80, livesAlone: false, phone: '010-1234-0005', guardian: '한지민(자녀)' },
  { id: 'M06', name: '오금자', dong: '문막읍', age: 73, livesAlone: true, phone: '010-1234-0006', guardian: '오태경(자녀)' },
  { id: 'M07', name: '윤병호', dong: '중앙동', age: 71, livesAlone: true, phone: '010-1234-0007', guardian: '미등록' },
  { id: 'M08', name: '강춘자', dong: '학성동', age: 84, livesAlone: true, phone: '010-1234-0008', guardian: '강민석(자녀)' },
  { id: 'M09', name: '서판돌', dong: '봉산동', age: 79, livesAlone: false, phone: '010-1234-0009', guardian: '서유진(자녀)' },
  { id: 'M10', name: '임순례', dong: '흥업면', age: 76, livesAlone: true, phone: '010-1234-0010', guardian: '임도현(자녀)' },
  { id: 'M11', name: '조갑생', dong: '부론면', age: 81, livesAlone: true, phone: '010-1234-0011', guardian: '미등록' },
  { id: 'M12', name: '남궁분', dong: '판부면', age: 77, livesAlone: true, phone: '010-1234-0012', guardian: '남기훈(자녀)' },
]

export const MEMBERS: Member[] = RAW.map((m) => ({
  ...m,
  ageBand: ageToBand(m.age),
}))

/** 일반 사용자 앱에 등록된 "우리 가족" (어머니) */
export const FAMILY_MEMBER: Member = MEMBERS[0]
