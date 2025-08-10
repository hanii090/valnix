"use client"

import { useCallback, useEffect, useState } from 'react'

export type HistoryItem = {
  id: string
  tool: string
  title: string
  input: string
  output: string
  createdAt: number
}

const keyFor = (tool: string) => `valnix:history:${tool}`

export function useToolHistory(tool: string) {
  const [items, setItems] = useState<HistoryItem[]>([])

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const raw = localStorage.getItem(keyFor(tool))
      if (raw) setItems(JSON.parse(raw))
    } catch {
      // ignore storage errors
    }
  }, [tool])

  const persist = useCallback((next: HistoryItem[]) => {
    setItems(next)
    try {
      localStorage.setItem(keyFor(tool), JSON.stringify(next))
    } catch {
      // quota or privacy mode
    }
  }, [tool])

  const save = useCallback((item: Omit<HistoryItem, 'id' | 'createdAt' | 'tool'>) => {
    const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const newItem: HistoryItem = { id, tool, createdAt: Date.now(), ...item }
    const next = [newItem, ...items].slice(0, 50)
    persist(next)
    return newItem
  }, [items, persist, tool])

  const remove = useCallback((id: string) => {
    const next = items.filter(i => i.id !== id)
    persist(next)
  }, [items, persist])

  const clear = useCallback(() => persist([]), [persist])

  return { items, save, remove, clear }
}
