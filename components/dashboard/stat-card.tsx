'use client'

import { cn } from '@/lib/utils'
import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  subtitle: string
  icon: LucideIcon
  iconColor?: string
  className?: string
}

export function StatCard({ title, value, subtitle, icon: Icon, iconColor = 'text-primary', className }: StatCardProps) {
  return (
    <div className={cn(
      'bg-card rounded-xl border border-border p-4 md:p-5 flex flex-col gap-3',
      className
    )}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{title}</span>
        <Icon className={cn('size-5', iconColor)} />
      </div>
      <div>
        <div className="font-display text-3xl md:text-4xl text-foreground">{value}</div>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      </div>
    </div>
  )
}
