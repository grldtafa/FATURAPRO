import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check } from 'lucide-react'

const PLANS = [
  {
    name: 'Gratuit',
    price: '0 €',
    period: '/mois',
    features: ['5 factures/mois', '1 template PDF', 'Clients illimités'],
    planKey: 'free',
    cta: 'Plan actuel',
  },
  {
    name: 'Pro',
    price: '9 €',
    period: '/mois',
    features: ['Factures illimitées', '3 templates PDF', 'Envoi par email', 'Devis', 'Support prioritaire'],
    planKey: 'pro',
    cta: 'Passer au Pro',
    popular: true,
  },
  {
    name: 'Business',
    price: '19 €',
    period: '/mois',
    features: ['Tout le Pro', 'Multi-utilisateurs', 'API accès', 'Exports comptables', 'Support dédié'],
    planKey: 'business',
    cta: 'Passer au Business',
  },
]

export default function BillingPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Abonnement</h1>
        <p className="text-sm text-gray-500 mt-1">
          Cette application fonctionne en local — aucun abonnement requis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const isCurrent = plan.planKey === 'free'
          return (
            <Card
              key={plan.planKey}
              className={`relative ${plan.popular ? 'border-blue-500 shadow-md' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-blue-600 text-white">Populaire</Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <p className="text-2xl font-bold text-gray-900">
                  {plan.price}
                  <span className="text-sm font-normal text-gray-500">{plan.period}</span>
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button className="w-full" variant="outline" disabled={isCurrent}>
                  {isCurrent ? 'Plan actuel' : plan.cta}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
