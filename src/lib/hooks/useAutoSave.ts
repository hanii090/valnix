import { useEffect, useRef, useCallback } from 'react'

interface UseAutoSaveOptions {
  key: string
  data: string
  delay?: number
  enabled?: boolean
}

export function useAutoSave({ key, data, delay = 2000, enabled = true }: UseAutoSaveOptions) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const saveToStorage = useCallback(() => {
    if (!enabled || !data.trim()) return
    
    try {
      const timestamp = new Date().toISOString()
      const savedData = {
        content: data,
        savedAt: timestamp,
        key
      }
      
      localStorage.setItem(`valnix-autosave-${key}`, JSON.stringify(savedData))
      
      // Keep a list of auto-saved items for cleanup
      const autoSavedKeys = JSON.parse(localStorage.getItem('valnix-autosave-keys') || '[]')
      if (!autoSavedKeys.includes(key)) {
        autoSavedKeys.push(key)
        localStorage.setItem('valnix-autosave-keys', JSON.stringify(autoSavedKeys))
      }
    } catch (error) {
      console.warn('Failed to auto-save:', error)
    }
  }, [key, data, enabled])

  useEffect(() => {
    if (!enabled) return

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    // Set new timeout for auto-save
    timeoutRef.current = setTimeout(saveToStorage, delay)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [data, delay, enabled, saveToStorage])

  const loadFromStorage = useCallback(() => {
    try {
      const saved = localStorage.getItem(`valnix-autosave-${key}`)
      if (saved) {
        const parsedData = JSON.parse(saved)
        return {
          content: parsedData.content,
          savedAt: new Date(parsedData.savedAt),
          isRecent: (Date.now() - new Date(parsedData.savedAt).getTime()) < 24 * 60 * 60 * 1000 // 24 hours
        }
      }
      return null
    } catch (error) {
      console.warn('Failed to load auto-saved data:', error)
      return null
    }
  }, [key])

  const clearAutoSave = useCallback(() => {
    try {
      localStorage.removeItem(`valnix-autosave-${key}`)
      
      // Remove from auto-saved keys list
      const autoSavedKeys = JSON.parse(localStorage.getItem('valnix-autosave-keys') || '[]')
      const updatedKeys = autoSavedKeys.filter((k: string) => k !== key)
      localStorage.setItem('valnix-autosave-keys', JSON.stringify(updatedKeys))
    } catch (error) {
      console.warn('Failed to clear auto-save:', error)
    }
  }, [key])

  const hasAutoSavedData = useCallback(() => {
    const saved = loadFromStorage()
    return saved !== null && saved.content.trim().length > 0
  }, [loadFromStorage])

  return {
    loadFromStorage,
    clearAutoSave,
    hasAutoSavedData
  }
}

// Utility function to clean up old auto-saved data
export function cleanupOldAutoSaves() {
  try {
    const autoSavedKeys = JSON.parse(localStorage.getItem('valnix-autosave-keys') || '[]')
    const cutoffTime = Date.now() - 7 * 24 * 60 * 60 * 1000 // 7 days

    autoSavedKeys.forEach((key: string) => {
      const saved = localStorage.getItem(`valnix-autosave-${key}`)
      if (saved) {
        try {
          const parsedData = JSON.parse(saved)
          if (new Date(parsedData.savedAt).getTime() < cutoffTime) {
            localStorage.removeItem(`valnix-autosave-${key}`)
          }
        } catch {
          // Invalid data, remove it
          localStorage.removeItem(`valnix-autosave-${key}`)
        }
      }
    })

    // Update the keys list
    const remainingKeys = autoSavedKeys.filter((key: string) => {
      return localStorage.getItem(`valnix-autosave-${key}`) !== null
    })
    localStorage.setItem('valnix-autosave-keys', JSON.stringify(remainingKeys))
  } catch (error) {
    console.warn('Failed to cleanup old auto-saves:', error)
  }
}
