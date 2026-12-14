import FlowPage, { type FlowItem } from './FlowPage'
import { catalog, categories } from '../pieces'

// Looks of the three category cards
const look: Record<string, string> = { Chairs: 'lounge-chair', Lighting: 'floor-lamp', Storage: 'sideboard' }
const items: FlowItem[] = categories.map((c) => {
  const rep = catalog.find((p) => p.id === look[c])!
  const count = catalog.filter((p) => p.category === c).length
  return {
    id: c,
    label: c,
    crumb: c,
    sub: `${count} ${count === 1 ? 'piece' : 'pieces'}`,
    image: rep.image,
    bg: rep.bg,
    dark: rep.dark,
  }
})

// Categories: the same carousel, one card per category. Opening one goes to the shop with it selected.
export default function CategoriesPage({ open, onPick }: { open: boolean; onPick: (category: string) => void }) {
  return <FlowPage open={open} title="Categories" items={items} pickIcon="arrow" onPick={(it) => onPick(it.id)} />
}
