import { z } from 'zod'

export const invoiceLineSchema = z.object({
  product_id: z.string().uuid().optional(),
  title: z.string().optional().default(''),
  description: z.string().min(1, 'La description est requise'),
  quantity: z.coerce.number().positive('La quantité doit être positive'),
  unit: z.string().min(1, "L'unité est requise"),
  unit_price: z.coerce.number().min(0, 'Le prix ne peut pas être négatif'),
  tva_rate: z.coerce.number().refine((v) => [0, 5.5, 10, 20].includes(v), {
    message: 'Taux TVA invalide',
  }),
})

export const invoiceSchema = z.object({
  client_id: z.string().uuid('Sélectionnez un client'),
  type: z.enum(['invoice', 'quote', 'credit_note']).default('invoice'),
  issue_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide'),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date invalide').optional().or(z.literal('')),
  template_id: z.enum(['modern', 'classic', 'minimal', 'legal']).default('legal'),
  notes: z.string().optional().default(''),
  payment_terms: z.string().optional().default(''),
  discount: z.coerce.number().min(0).default(0),
  lines: z.array(invoiceLineSchema).min(1, 'Ajoutez au moins une ligne'),
})

export type InvoiceSchemaType = z.infer<typeof invoiceSchema>
export type InvoiceLineSchemaType = z.infer<typeof invoiceLineSchema>

export const clientSchema = z.object({
  type: z.enum(['company', 'individual']).default('company'),
  name: z.string().min(1, 'Le nom est requis'),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  phone: z.string().optional().default(''),
  address: z.string().optional().default(''),
  city: z.string().optional().default(''),
  zip_code: z.string().optional().default(''),
  country: z.string().default('France'),
  siret: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{9}$/.test(v.replace(/\s/g, '')), {
      message: 'SIREN invalide (9 chiffres)',
    }),
  tva_number: z.string().optional().default(''),
  notes: z.string().optional().default(''),
})

export type ClientSchemaType = z.infer<typeof clientSchema>

export const productSchema = z.object({
  name: z.string().min(1, 'Le nom est requis'),
  description: z.string().optional().default(''),
  unit_price: z.coerce.number().min(0, 'Le prix ne peut pas être négatif'),
  unit: z.string().min(1, "L'unité est requise"),
  tva_rate: z.coerce.number().refine((v) => [0, 5.5, 10, 20].includes(v), {
    message: 'Taux TVA invalide',
  }),
})

export type ProductSchemaType = z.infer<typeof productSchema>

export const profileSchema = z.object({
  company_name: z.string().min(1, "Le nom de l'entreprise est requis"),
  legal_form: z.enum(['auto-entrepreneur', 'SARL', 'SAS', 'SA', 'EURL', 'SNC', 'autre']),
  siret: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{14}$/.test(v.replace(/\s/g, '')), {
      message: 'SIRET invalide',
    }),
  tva_number: z.string().optional().default(''),
  address: z.string().optional().default(''),
  city: z.string().optional().default(''),
  zip_code: z.string().optional().default(''),
  country: z.string().default('France'),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  phone: z.string().optional().default(''),
  iban: z.string().optional().default(''),
  bic: z.string().optional().default(''),
})

export type ProfileSchemaType = z.infer<typeof profileSchema>
