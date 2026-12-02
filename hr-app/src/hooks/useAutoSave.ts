'use client'

import { useCallback, useEffect, useState } from 'react'

function accessDrafts<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('TalentMatchDrafts', 1)
    open.onupgradeneeded = () => {
      if (!open.result.objectStoreNames.contains('drafts')) {
        open.result.createObjectStore('drafts', { keyPath: 'key' })
      }
    }
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      try {
        const transaction = db.transaction('drafts', mode)
        const request = operation(transaction.objectStore('drafts'))
        transaction.oncomplete = () => {
          db.close()
          resolve(request.result)
        }
        transaction.onabort = () => {
          db.close()
          reject(transaction.error ?? request.error)
        }
      } catch (error) {
        db.close()
        reject(error)
      }
    }
  })
}

interface UseAutoSaveOptions<T> {
  data: T
  saveKey: string | null
  enabled: boolean
}

export function useAutoSave<T>({ data, saveKey, enabled }: UseAutoSaveOptions<T>) {
  const [lastSavedKey, setLastSavedKey] = useState<string | null>(null)

  useEffect(() => {
    if (!saveKey || !enabled || typeof indexedDB === 'undefined') return

    let active = true
    const timer = setTimeout(async () => {
      try {
        await accessDrafts('readwrite', (store) => store.put({ key: saveKey, data }))
        if (active) setLastSavedKey(saveKey)
      } catch (error) {
        console.error('Не удалось сохранить черновик', error)
      }
    }, 5000)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [data, enabled, saveKey])

  const restoreData = useCallback(async (): Promise<T | null> => {
    if (!saveKey || typeof indexedDB === 'undefined') return null
    try {
      const draft: { data: T } | undefined = await accessDrafts('readonly', (store) => store.get(saveKey))
      return draft?.data ?? null
    } catch {
      return null
    }
  }, [saveKey])

  const clearDraft = useCallback(async () => {
    if (!saveKey || typeof indexedDB === 'undefined') return
    try {
      await accessDrafts('readwrite', (store) => store.delete(saveKey))
      setLastSavedKey(null)
    } catch (error) {
      console.error('Не удалось удалить черновик', error)
    }
  }, [saveKey])

  return { restoreData, clearDraft, hasSaved: saveKey !== null && saveKey === lastSavedKey }
}
