export type LegalForm =
  | 'auto-entrepreneur'
  | 'SARL'
  | 'SAS'
  | 'SA'
  | 'EURL'
  | 'SNC'
  | 'autre'

export type Plan = 'free' | 'pro' | 'business'

export interface UserProfile {
  id: string
  company_name: string
  legal_form: LegalForm
  siret: string | null
  tva_number: string | null
  address: string | null
  city: string | null
  zip_code: string | null
  country: string
  logo_url: string | null
  email: string | null
  phone: string | null
  iban: string | null
  bic: string | null
  invoice_prefix: string
  invoice_counter: number
  payment_conditions: string | null
  footer_text: string | null
  plan: Plan
  created_at: string
}
