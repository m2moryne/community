import badge from '../assets/team-badge.webp'
import { cn } from '../lib/cn'

/** Marks someone from the Oryne team. Rendered by design/blender/team_badge.py in m2moryne/Oryne. */
export function TeamBadge({ className }: { className?: string }) {
  return (
    <span className={cn('group/team relative inline-flex align-middle', className)}>
      <img src={badge} alt="Oryne team" width={20} height={20} className="size-5" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap bg-charcoal px-2 py-1 text-xs font-medium text-white group-hover/team:block"
      >
        Oryne team
      </span>
    </span>
  )
}
