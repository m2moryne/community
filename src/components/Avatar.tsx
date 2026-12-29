import { cn } from '../lib/cn'

/** A person's picture from their sign-in, or their initial. */
export function Avatar({ name, src, className }: { name: string; src: string | null; className?: string }) {
  return src ? (
    <img src={src} alt="" referrerPolicy="no-referrer" className={cn('size-8 rounded-full object-cover', className)} />
  ) : (
    <span aria-hidden="true" className={cn('flex size-8 items-center justify-center rounded-full bg-charcoal text-xs font-medium text-cream', className)}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  )
}
