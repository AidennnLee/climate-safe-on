import { useEffect, type ReactNode } from 'react'
import { useStore } from '../store/useStore'

/** 모바일 앱 시뮬레이터 외곽 (375 x 812) */
export default function PhoneFrame({ children }: { children: ReactNode }) {
  const toast = useStore((s) => s.toast)
  const clearToast = useStore((s) => s.clearToast)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(clearToast, 2200)
    return () => clearTimeout(t)
  }, [toast, clearToast])

  return (
    <div className="phone">
      <div className="phone__notch" />
      <div className="phone__status">
        <span>9:41</span>
        <span className="dots">●●● 📶 🔋</span>
      </div>
      <div className="phone__body">{children}</div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
