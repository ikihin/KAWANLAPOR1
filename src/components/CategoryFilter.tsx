import { 
  Construction, 
  TreePine, 
  Shield, 
  Heart, 
  GraduationCap, 
  Lightbulb,
  AlertTriangle,
  Grid3x3
} from 'lucide-react'

export const CATEGORIES = [
  { id: 'all', label: 'Semua', icon: Grid3x3 },
  { id: 'infrastruktur', label: 'Infrastruktur', icon: Construction },
  { id: 'lingkungan', label: 'Lingkungan', icon: TreePine },
  { id: 'keamanan', label: 'Keamanan', icon: Shield },
  { id: 'kesehatan', label: 'Kesehatan', icon: Heart },
  { id: 'pendidikan', label: 'Pendidikan', icon: GraduationCap },
  { id: 'utilitas', label: 'Utilitas', icon: Lightbulb },
  { id: 'lainnya', label: 'Lainnya', icon: AlertTriangle },
]

interface CategoryFilterProps {
  selected: string
  onSelect: (category: string) => void
}

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((category) => {
        const Icon = category.icon
        const isSelected = selected === category.id
        
        return (
          <button
            key={category.id}
            onClick={() => onSelect(category.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              isSelected
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300 hover:bg-blue-50'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-sm font-medium">{category.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export function getCategoryIcon(categoryId: string) {
  const category = CATEGORIES.find(c => c.id === categoryId)
  return category?.icon || AlertTriangle
}

export function getCategoryLabel(categoryId: string) {
  const category = CATEGORIES.find(c => c.id === categoryId)
  return category?.label || 'Lainnya'
}
