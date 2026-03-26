'use client'

import { useState, useEffect } from 'react'
import { useFitnessStore } from '@/lib/fitness-store'
import { Button } from '@/components/ui/button'
import { Save } from 'lucide-react'

export function NotesPanel() {
  const { notes, setNote } = useFitnessStore()
  const today = new Date().toISOString().split('T')[0]
  const [noteText, setNoteText] = useState('')
  const [saved, setSaved] = useState(false)
  
  useEffect(() => {
    if (notes[today]) {
      setNoteText(notes[today])
    }
  }, [notes, today])
  
  const handleSave = () => {
    setNote(today, noteText)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }
  
  return (
    <div className="bg-card rounded-xl border border-border p-4 md:p-6">
      <h3 className="font-semibold text-foreground mb-4">Daily Notes</h3>
      
      <textarea
        value={noteText}
        onChange={(e) => setNoteText(e.target.value)}
        placeholder="How are you feeling today? Any soreness? Energy levels?"
        rows={5}
        className="w-full bg-input border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-y mb-3"
      />
      
      <Button onClick={handleSave} size="sm" className="gap-2 w-full sm:w-auto">
        <Save className="size-4" />
        {saved ? 'SAVED!' : 'SAVE NOTE'}
      </Button>
    </div>
  )
}
