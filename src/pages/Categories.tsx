import { Link } from 'react-router-dom'
import { usePageMeta } from '../hooks/usePageMeta'
import { useCategories } from '../lib/categories'

/** Every category, with what it is for and how many topics it holds. */
export default function Categories() {
  usePageMeta({ title: 'Categories | Oryne community', description: 'Every category in the Oryne community.', path: '/categories' })
  const categories = useCategories()
  return (
    <div>
      <h1 className="border-b border-line pb-3 text-lg font-medium">Categories</h1>
      <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-x-4 px-2 py-3 text-sm text-muted">
        <span>Category</span>
        <span className="text-center">Topics</span>
      </div>
      <ul className="divide-y divide-line border-t border-line">
        {categories.map((category) => (
          <li key={category.id}>
            <Link to={`/c/${category.id}`} className="grid grid-cols-[minmax(0,1fr)_5rem] items-center gap-x-4 px-2 py-5 transition-colors hover:bg-charcoal/[0.03]">
              <span className="flex items-stretch gap-4">
                <span aria-hidden="true" className="w-1.5 shrink-0" style={{ backgroundColor: category.color }} />
                <span>
                  <span className="block text-lg font-medium tracking-[-0.01em]">{category.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">{category.text}</span>
                </span>
              </span>
              <span className="text-center text-sm">{category.topics ?? 0}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
