import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check } from 'lucide-react'

const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Design épuré avec couleurs et logo en haut à gauche',
    preview: 'bg-gradient-to-br from-blue-50 to-white',
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Style traditionnel, tableau bien structuré',
    preview: 'bg-gradient-to-br from-gray-50 to-white',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Ultra-épuré, typographie seule',
    preview: 'bg-white border border-gray-200',
  },
  {
    id: 'legal',
    name: 'Legal',
    description: 'Format légal français, mentions obligatoires en pied de page',
    preview: 'bg-gradient-to-br from-slate-50 to-white',
  },
]

export default function TemplatesPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Templates PDF</h1>
        <p className="text-sm text-gray-500 mt-1">
          Choisissez le design de vos factures lors de la création
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TEMPLATES.map((tpl) => (
          <Card key={tpl.id} className="relative">
            <div className="absolute top-2 right-2">
              <Badge className="bg-green-100 text-green-700 text-xs">
                <Check className="mr-1 h-3 w-3" />Disponible
              </Badge>
            </div>
            <div className={`h-32 rounded-t-lg ${tpl.preview} flex items-center justify-center`}>
              <div className="w-20 h-24 bg-white rounded shadow-sm border border-gray-100 p-1">
                <div className="h-2 bg-blue-400 rounded mb-1" />
                <div className="h-1 bg-gray-200 rounded mb-0.5 w-3/4" />
                <div className="h-1 bg-gray-200 rounded mb-1 w-1/2" />
                <div className="h-0.5 bg-gray-100 rounded mb-0.5" />
                <div className="h-0.5 bg-gray-100 rounded mb-0.5" />
                <div className="h-0.5 bg-gray-100 rounded" />
              </div>
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{tpl.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-gray-500">{tpl.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-xs text-gray-400">
        Le template est sélectionnable lors de la création de chaque facture.
      </p>
    </div>
  )
}
