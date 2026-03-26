'use client'

import { useState } from 'react'
import { useFitnessStore } from '@/lib/fitness-store'
import { regimeToCSV } from '@/lib/csv-parser'
import { Button } from '@/components/ui/button'
import { Download, Upload, FileText, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

type ImportStatus = 'idle' | 'reading' | 'uploading' | 'success' | 'error'

export function RegimeManager() {
  const { regime, importRegimeCSV } = useFitnessStore()
  const [importStatus, setImportStatus] = useState<ImportStatus>('idle')
  const [statusMessage, setStatusMessage] = useState('')

  const totalExercises = Object.values(regime).reduce((acc, day) => {
    return acc + day.morning.exercises.length + day.evening.exercises.length
  }, 0)

  const activeDays = Object.values(regime).filter(
    day => day.morning.exercises.length > 0 || day.evening.exercises.length > 0
  ).length

  const handleExport = () => {
    const csvContent = regimeToCSV(regime)
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'fitness-regime.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.csv'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      setImportStatus('reading')
      setStatusMessage('Reading file...')

      try {
        const csvText = await file.text()
        setImportStatus('uploading')
        setStatusMessage('Parsing & saving regime...')

        await importRegimeCSV(csvText)

        setImportStatus('success')
        setStatusMessage(`Imported ${file.name} successfully!`)
        setTimeout(() => {
          setImportStatus('idle')
          setStatusMessage('')
        }, 3000)
      } catch (err) {
        setImportStatus('error')
        setStatusMessage(err instanceof Error ? err.message : 'Import failed')
        setTimeout(() => {
          setImportStatus('idle')
          setStatusMessage('')
        }, 5000)
      }
    }
    input.click()
  }

  const isImporting = importStatus === 'reading' || importStatus === 'uploading'

  return (
    <div className="bg-card rounded-xl border border-border p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FileText className="size-5 text-primary" />
          <h3 className="font-semibold text-foreground">Workout Regime</h3>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={handleExport} disabled={isImporting}>
            <Download className="size-4" />
            EXPORT CSV
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={handleImport} disabled={isImporting}>
            {isImporting ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
            {isImporting ? 'IMPORTING...' : 'IMPORT CSV'}
          </Button>
        </div>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        Active regime: <span className="text-foreground font-medium">{totalExercises} exercises</span> across{' '}
        <span className="text-foreground font-medium">{activeDays} days</span>
      </p>

      {statusMessage && (
        <div className={`flex items-center gap-2 text-xs mb-3 ${
          importStatus === 'success' ? 'text-success' :
          importStatus === 'error' ? 'text-danger' :
          'text-muted-foreground'
        }`}>
          {importStatus === 'success' && <CheckCircle className="size-3.5" />}
          {importStatus === 'error' && <AlertCircle className="size-3.5" />}
          {isImporting && <Loader2 className="size-3.5 animate-spin" />}
          {statusMessage}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        27 columns: exercises, cues, voice cues, YouTube links, timer settings, per-exercise sets. Edit in Sheets and re-import.
      </p>
    </div>
  )
}
