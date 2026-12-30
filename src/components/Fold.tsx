import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Icon } from './Icon'

/** A line you open to read more: long rules stay out of the way until someone wants them. */
export function Fold({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <details className={cn('group/fold', className)}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium transition-colors hover:bg-charcoal/[0.03] [&::-webkit-details-marker]:hidden">
        {title}
        <Icon icon={ChevronRight} size={17} className="shrink-0 text-muted transition-transform group-open/fold:rotate-90" />
      </summary>
      <div className="px-5 pb-6 pt-1 text-[0.9375rem]">{children}</div>
    </details>
  )
}
