'use client'

import { useState } from 'react'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { matchingAPI } from '@/lib/api-client'
import { isDemoMode } from '@/lib/test-auth'

interface FavoriteButtonProps {
  matchId: string
  initialSaved?: boolean
  onChange?: (saved: boolean) => void
}

export function FavoriteButton({ matchId, initialSaved = false, onChange }: FavoriteButtonProps) {
  const [saved, setSaved] = useState(initialSaved)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  async function toggle() {
    const next = !saved
    if (isDemoMode()) {
      setSaved(next)
      return
    }

    setLoading(true)
    try {
      const { data } = await matchingAPI.updateCandidateFavorite(matchId, next)
      if (!data.success) throw new Error(data.message)
      setSaved(next)
      onChange?.(next)
    } catch {
      toast({ title: 'Не удалось обновить избранное', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button size="sm" variant="outline" type="button" aria-pressed={saved} disabled={loading} onClick={toggle}>
      <Heart className={saved ? 'fill-current' : ''} />
      {saved ? 'В избранном' : 'В избранное'}
    </Button>
  )
}
