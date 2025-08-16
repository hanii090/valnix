"use client"
import { useState, useCallback, createContext, useContext, ReactNode } from 'react'

export interface Toast {
  id: string
  title?: string
  description?: string
  variant?: 'default' | 'success' | 'error'
}

interface ToastContextValue {
  toasts: Toast[]
  push: (t: Omit<Toast, 'id'>) => void
  dismiss: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((prev) => [...prev, { id, ...t }])
    setTimeout(() => setToasts((prev) => prev.filter(x => x.id !== id)), 5000)
  }, [])
  const dismiss = useCallback((id: string) => setToasts(prev => prev.filter(t => t.id !== id)), [])
  return (
    <ToastContext.Provider value={{ toasts, push, dismiss }}>
      {children}
      <div className="fixed z-50 top-4 right-4 space-y-2 w-72">
        {toasts.map(t => {
          let desc = t.description
          let ref: string | null = null
          if (desc && desc.includes('[ref:')) {
            const match = desc.match(/\[ref: (.+?)\]/)
            if (match) {
              ref = match[1]
              desc = desc.replace(match[0], '').trim()
            }
          }
          return (
            <div key={t.id} className={`rounded-md border p-3 text-sm shadow bg-background/90 backdrop-blur ${t.variant === 'success' ? 'border-green-500 text-green-600' : t.variant === 'error' ? 'border-red-500 text-red-600' : 'border-border'}` }>
              {t.title && <div className="font-medium mb-0.5">{t.title}</div>}
              {desc && <div className="opacity-90 leading-snug whitespace-pre-wrap">{desc}</div>}
              {ref && (
                <div className="mt-1 text-[10px] tracking-wide font-mono opacity-70 flex justify-between items-center">
                  <span>ref</span>
                  <span className="select-all">{ref}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
