export type TVARate = 0 | 5.5 | 10 | 20

export interface Product {
  id: string
  user_id: string
  name: string
  description: string | null
  unit_price: number
  unit: string
  tva_rate: TVARate
  created_at: string
}

export type ProductInsert = Omit<Product, 'id' | 'user_id' | 'created_at'>
export type ProductUpdate = Partial<ProductInsert>
