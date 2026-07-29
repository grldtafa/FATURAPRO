export type ClientType = 'company' | 'individual'

export interface Client {
  id: string
  user_id: string
  type: ClientType
  name: string
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  zip_code: string | null
  country: string
  siret: string | null
  tva_number: string | null
  notes: string | null
  created_at: string
}

export type ClientInsert = Omit<Client, 'id' | 'user_id' | 'created_at'>
export type ClientUpdate = Partial<ClientInsert>
