import { create } from 'zustand'
import type { CallLog, CallResult, Member } from '../data/types'
import { FAMILY_MEMBER, MEMBERS } from '../data/members'
import {
  computeMemberRisk,
  computeDongRisk,
  scenarioOpts,
  type WeatherScenario,
} from '../utils/riskCalculator'
import { shouldAutoCall } from '../utils/aiEngine'

// ============================================================================
// 전역 상태 — 사용자 앱과 관리자 대시보드가 공유.
//  · 사용자 앱에서 발생시킨 안심콜이 관리자 로그에 실시간으로 반영된다.
//  · AI가 위험 등급(80+) 진입을 감지하면 자동으로 안심콜을 발신(시뮬레이션)한다.
// ============================================================================

export type Role = 'guest' | 'user' | 'admin'

/** 가족(어머니) 안심콜 진행 상태 */
export interface FamilyCallState {
  status: 'idle' | 'sent' | 'responded'
  result: CallResult | null
  /** 연동된 로그 id */
  logId: string | null
}

interface StoreState {
  role: Role
  /** 현재 기상 시나리오(전역) — 평상시 / 폭염특보 */
  scenario: WeatherScenario
  family: Member
  familyCall: FamilyCallState
  logs: CallLog[]
  toast: string | null
  _seq: number

  // actions
  login: (role: Exclude<Role, 'guest'>) => void
  logout: () => void
  setScenario: (s: WeatherScenario) => void
  triggerEmergency: () => void
  respondCall: (result: Exclude<CallResult, 'pending'>) => void
  resetFamilyDemo: () => void
  adminAutoDispatch: () => number
  showToast: (msg: string) => void
  clearToast: () => void
}

// 과거 안심콜 이력 시드 — 어머니(김순자) 기준 (공모전 시연용 가상 기록)
const SEED_LOGS: CallLog[] = [
  { id: 'L002', time: '15:24', dateLabel: '어제', dong: FAMILY_MEMBER.dong, recipient: FAMILY_MEMBER.name, score: 84, result: 'good', aiTriggered: true },
  { id: 'L001', time: '14:10', dateLabel: '6.24', dong: FAMILY_MEMBER.dong, recipient: FAMILY_MEMBER.name, score: 81, result: 'help', aiTriggered: true },
]

function nowHHMM(): string {
  const d = new Date()
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

// 데모 편의: ?role=user / ?role=admin 으로 특정 화면에 바로 진입
function initialRole(): Role {
  if (typeof window === 'undefined') return 'guest'
  const r = new URLSearchParams(window.location.search).get('role')
  return r === 'user' || r === 'admin' ? r : 'guest'
}

// 데모 편의: ?scenario=heatwave 로 폭염 상태에서 시작
function initialScenario(): WeatherScenario {
  if (typeof window === 'undefined') return 'normal'
  const s = new URLSearchParams(window.location.search).get('scenario')
  return s === 'heatwave' ? 'heatwave' : 'normal'
}

export const useStore = create<StoreState>((set, get) => ({
  role: initialRole(),
  scenario: initialScenario(),
  family: FAMILY_MEMBER,
  familyCall: { status: 'idle', result: null, logId: null },
  logs: SEED_LOGS,
  toast: null,
  _seq: SEED_LOGS.length,

  login: (role) => set({ role }),
  logout: () => set({ role: 'guest' }),
  setScenario: (s) => set({ scenario: s }),

  // 데모 트리거: 지역에 폭염특보 발생 → AI 위험 감지 → 자동 안심콜
  triggerEmergency: () => {
    const { family, _seq } = get()
    const risk = computeMemberRisk(family.dong, family.age, 'today', scenarioOpts('heatwave'))

    if (!shouldAutoCall(risk)) {
      // 안전망: 위험 등급이 아니면 시나리오만 전환
      set({ scenario: 'heatwave' })
      return
    }

    const seq = _seq + 1
    const logId = `L${String(seq).padStart(3, '0')}`
    const log: CallLog = {
      id: logId,
      time: nowHHMM(),
      dateLabel: '오늘',
      dong: family.dong,
      recipient: family.name,
      score: risk.score,
      result: 'pending',
      aiTriggered: true,
    }
    set({
      scenario: 'heatwave',
      _seq: seq,
      familyCall: { status: 'sent', result: 'pending', logId },
      logs: [log, ...get().logs],
    })
  },

  // ARS 응답 선택 → 가족 카드 + 연동 로그 갱신
  respondCall: (result) => {
    const { familyCall, logs } = get()
    set({
      familyCall: { ...familyCall, status: 'responded', result },
      logs: logs.map((l) =>
        l.id === familyCall.logId ? { ...l, result } : l,
      ),
    })
  },

  resetFamilyDemo: () =>
    set({
      scenario: 'normal',
      familyCall: { status: 'idle', result: null, logId: null },
    }),

  // 관리자: AI가 위험(80+) 행정동의 등록 회원에게 자동 안심콜 일괄 발신
  adminAutoDispatch: () => {
    const { logs, _seq, scenario } = get()
    const alreadyCalled = new Set(logs.map((l) => l.recipient))
    const newLogs: CallLog[] = []
    let seq = _seq

    for (const m of MEMBERS) {
      if (alreadyCalled.has(m.name)) continue
      const risk = computeDongRisk(m.dong, 'today', scenarioOpts(scenario))
      if (!shouldAutoCall(risk)) continue
      seq += 1
      // 데모 다양성: 발신 결과를 결정적으로 분배
      const pool: CallResult[] = ['good', 'good', 'help', 'noanswer', 'connect']
      const result = pool[seq % pool.length]
      newLogs.push({
        id: `L${String(seq).padStart(3, '0')}`,
        time: nowHHMM(),
        dateLabel: '오늘',
        dong: m.dong,
        recipient: m.name,
        score: risk.score,
        result,
        aiTriggered: true,
      })
    }

    if (newLogs.length === 0) return 0
    set({ _seq: seq, logs: [...newLogs.reverse(), ...logs] })
    return newLogs.length
  },

  showToast: (msg) => set({ toast: msg }),
  clearToast: () => set({ toast: null }),
}))
