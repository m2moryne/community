import { cn } from '../lib/cn'

/** Three pulsing dots, shown while a page's content is on its way. */
export function Loader({ className }: { className?: string }) {
  return (
    <div role="status" className={cn('py-16', className)}>
      <span aria-hidden="true" className="loader" />
      <span className="sr-only">Loading</span>
    </div>
  )
}
