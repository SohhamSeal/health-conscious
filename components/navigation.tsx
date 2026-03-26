'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { getCurrentDayKey, type DayKey } from '@/lib/fitness-data'
import { Activity } from 'lucide-react'

const days: { key: DayKey; label: string }[] = [
  { key: 'mon', label: 'MON' },
  { key: 'tue', label: 'TUE' },
  { key: 'wed', label: 'WED' },
  { key: 'thu', label: 'THU' },
  { key: 'fri', label: 'FRI' },
  { key: 'sat', label: 'SAT' },
  { key: 'sun', label: 'SUN' }
]

export function Navigation() {
  const pathname = usePathname()
  const currentDayKey = getCurrentDayKey()
  
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-14 md:h-16">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex items-center gap-2 text-primary font-display text-xl md:text-2xl tracking-wide hover:opacity-80 transition-opacity"
          >
            <Activity className="size-5 md:size-6" />
            <span>FITNESS OS</span>
          </Link>
          
          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 md:gap-2">
            {/* Dashboard */}
            <Link
              href="/"
              className={cn(
                'px-2 md:px-3 py-1.5 rounded-md text-xs md:text-sm font-medium transition-all',
                pathname === '/' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
            >
              Dashboard
            </Link>
            
            {/* Day Tabs */}
            <div className="hidden sm:flex items-center gap-1">
              {days.map(({ key, label }) => {
                const isActive = pathname === `/day/${key}`
                const isToday = key === currentDayKey
                
                return (
                  <Link
                    key={key}
                    href={`/day/${key}`}
                    className={cn(
                      'px-2 md:px-3 py-1.5 rounded-md text-xs md:text-sm font-mono font-medium transition-all relative',
                      isActive 
                        ? 'bg-primary text-primary-foreground' 
                        : isToday
                          ? 'bg-accent/50 text-accent-foreground ring-1 ring-accent'
                          : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                    )}
                  >
                    {label}
                    {isToday && !isActive && (
                      <span className="absolute -top-0.5 -right-0.5 size-2 bg-primary rounded-full" />
                    )}
                  </Link>
                )
              })}
            </div>
            
            {/* Mobile Day Selector */}
            <div className="sm:hidden">
              <select
                value={pathname.startsWith('/day/') ? pathname.split('/')[2] : ''}
                onChange={(e) => {
                  if (e.target.value) {
                    window.location.href = `/day/${e.target.value}`
                  }
                }}
                className="bg-secondary text-secondary-foreground px-2 py-1.5 rounded-md text-xs font-mono"
              >
                <option value="">Days</option>
                {days.map(({ key, label }) => (
                  <option key={key} value={key}>
                    {label} {key === currentDayKey ? '(Today)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}
