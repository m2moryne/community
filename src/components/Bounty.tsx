import { Link } from 'react-router-dom'
import type { Bounty, TopicSummary } from '../lib/api'
import { cn } from '../lib/cn'
import { Body } from './Body'
import { Fold } from './Fold'

const CONTACT = 'info@oryne.org'

/** What an entry should say. The reply box can be filled with it. */
export const ENTRY_FORM = `What I made:

Code:

Testnet transactions:

What was confusing or broken:
`

/** They hold for every bounty. What is particular to one is in its own rules. */
const generalRules = [
  'Enter by replying to the bounty before it closes. The time on your reply is the time of your entry.',
  'You can enter every bounty, once each. You can win one: if you place in several, you get the largest reward.',
  'The work must be yours. AI tools are fine, but you should be able to explain your code. If two entries are nearly the same, the earlier one counts.',
  'Use Oryne on testnet only. Never use real money for a bounty.',
  'Never post a secret key, a recovery phrase or a login code. An entry that shows one is removed; replace the key, then enter again.',
  'Keep your code public until the winners are announced.',
  'The Oryne team picks the winners using what the bounty says it is judged on, and says why. If too few entries meet the rules, we may award fewer rewards.',
  'Winners are announced in the bounty within 3 days of it closing, and paid within 7 days after they confirm how, by M-Pesa or in USDC on Stellar.',
  'Do not post your phone number or payment details here. Winners are told in the bounty how to reach us privately.',
  'The Oryne team, and people who judge entries, cannot win.',
  'Found a security problem? Do not post it as an entry. Report it privately at https://pay.oryne.org/security/disclosure',
]

export function GeneralRules() {
  return (
    <>
      <ol className="list-decimal space-y-2.5 pl-5 leading-relaxed marker:text-muted">
        {generalRules.map((rule) => (
          <li key={rule} className="pl-1">
            <Body text={rule} />
          </li>
        ))}
      </ol>
      <p className="mt-5 text-muted">
        Questions about a bounty? Reply to it, or write to{' '}
        <a href={`mailto:${CONTACT}`} className="underline underline-offset-4">
          {CONTACT}
        </a>
        .
      </p>
    </>
  )
}

export const isClosed = (bounty: Bounty, locked: boolean) => locked || bounty.closesAt * 1000 <= Date.now()

const people = (count: number) => (count === 1 ? '1 winner' : `${count} winners`)
const entries = (count: number) => (count === 1 ? '1 reply' : `${count} replies`)

function closesIn(at: number) {
  const hours = (at * 1000 - Date.now()) / 3_600_000
  if (hours < 1) return 'closes within the hour'
  if (hours < 48) return `closes in ${Math.floor(hours)} ${Math.floor(hours) === 1 ? 'hour' : 'hours'}`
  return `closes in ${Math.floor(hours / 24)} days`
}

/** On the Bounties page: how it works, the general rules folded, then each bounty with its reward first. */
export function BountyList({ topics }: { topics: TopicSummary[] }) {
  return (
    <ul className="divide-y divide-line border-b border-line">
      {topics.map((topic) => {
        const bounty = topic.bounty
        const closed = !!bounty && isClosed(bounty, topic.locked)
        return (
          <li key={topic.id}>
            <Link to={`/t/${topic.id}`} className="grid gap-x-8 gap-y-2 px-2 py-6 transition-colors hover:bg-charcoal/[0.03] sm:grid-cols-[9rem_minmax(0,1fr)]">
              <div className={cn(closed && 'text-muted')}>
                <p className="text-2xl font-semibold tracking-[-0.03em]">{bounty?.reward ?? 'Notice'}</p>
                {bounty && <p className="mt-0.5 text-sm text-muted">{bounty.winners === 1 ? 'one winner' : 'each'}</p>}
              </div>
              <div className="min-w-0">
                <p className="text-lg font-medium leading-snug tracking-[-0.01em]">{topic.title}</p>
                <p className="mt-1.5 line-clamp-2 text-[0.9375rem] leading-relaxed text-muted">{topic.excerpt}</p>
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                  {bounty && <span className={cn('font-medium', closed ? 'text-muted' : 'text-green')}>{closed ? 'Closed' : 'Open'}</span>}
                  {bounty && <span>{people(bounty.winners)}</span>}
                  {bounty && !closed && <span>{closesIn(bounty.closesAt)}</span>}
                  <span>{entries(topic.replies)}</span>
                </p>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function BountyIntro() {
  return (
    <div className="mt-8">
      <h1 className="text-3xl tracking-[-0.03em]">Build something small, get paid for it</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted">
        Pick a bounty, do the task on testnet, and reply with your entry before it closes. Each one says what it pays and how it is judged.
      </p>
      <div className="mb-8 mt-6 border border-line">
        <Fold title="Rules for every bounty">
          <GeneralRules />
        </Fold>
      </div>
    </div>
  )
}

/** On a bounty: its terms at a glance, and both sets of rules a click away. */
export function BountyPanel({ bounty, locked }: { bounty: Bounty; locked: boolean }) {
  const closed = isClosed(bounty, locked)
  const facts: Array<[string, string, string?]> = [
    ['Reward', bounty.reward, bounty.winners === 1 ? undefined : 'for each winner'],
    ['Winners', String(bounty.winners)],
    [
      closed ? 'Closed' : 'Closes',
      new Date(bounty.closesAt * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      closed ? undefined : new Date(bounty.closesAt * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }),
    ],
  ]
  return (
    <section aria-label="About this bounty" className="mt-8 border border-line">
      <dl className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
        {facts.map(([label, value, note], index) => (
          <div key={label} className={cn('bg-white px-5 py-4', index === 2 && 'col-span-2 sm:col-span-1')}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-xl font-semibold tracking-[-0.02em]">{value}</dd>
            {note && <dd className="text-sm text-muted">{note}</dd>}
          </div>
        ))}
      </dl>
      {bounty.rules && (
        <Fold title="Rules for this bounty" className="border-t border-line">
          <Body text={bounty.rules} />
        </Fold>
      )}
      <Fold title="Rules for every bounty" className="border-t border-line">
        <GeneralRules />
      </Fold>
    </section>
  )
}
