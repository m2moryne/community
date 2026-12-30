import { TeamBadge } from '../components/TeamBadge'
import { usePageMeta } from '../hooks/usePageMeta'

const rules: Array<[string, string]> = [
  ['Be kind and specific.', 'Disagree with the idea, not the person. A good question says what you tried, what you expected and what happened.'],
  ['Never share secrets.', 'No secret keys, agent secrets, seed phrases or API keys, ever. If you pasted one by accident, remove the post and rotate the key.'],
  ['Stay on topic.', 'This is for building with Oryne and agent payments. No ads, no job spam, no token promotion.'],
  ['No financial advice, no scams.', 'We do not give investment advice here. Posts that try to move people’s money outside the product are removed.'],
  ['Credit your sources.', 'Link to code and ideas that are not yours. Open source is a gift; say thank you.'],
  ['Help us keep it clean.', 'Report posts that break these guidelines. Moderators can remove posts, close topics and remove accounts that keep breaking them.'],
]

export default function Guidelines() {
  usePageMeta({ title: 'Community guidelines | Oryne community', description: 'How we treat each other in the Oryne community.', path: '/guidelines' })
  return (
    <div>
      <div>
        <div className="max-w-3xl">
          <h1 className="text-3xl tracking-[-0.03em]">Community guidelines</h1>
          <p className="type-lede mt-6 text-muted">A short list. The point is a place where builders get answers.</p>
          <ol className="mt-12 divide-y divide-line border-y border-line">
            {rules.map(([title, text], index) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-6">
                <span className="type-label tabular-nums text-muted">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h2 className="text-lg tracking-[-0.01em]">{title}</h2>
                  <p className="mt-1.5 leading-relaxed text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-sm text-muted">
            <TeamBadge className="mr-1.5" /> This badge next to a name means the person is on the Oryne team. Nobody on the team will ever ask for your secret keys.
          </p>
          <p className="mt-4 text-sm text-muted">
            Found a security problem in Oryne itself? Don’t post it here. Follow the disclosure steps at pay.oryne.org/security/disclosure.
          </p>
        </div>
      </div>
    </div>
  )
}
