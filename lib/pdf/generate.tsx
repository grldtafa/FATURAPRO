import { renderToBuffer } from '@react-pdf/renderer'
import type { InvoiceWithLines } from '@/types/invoice'
import type { UserProfile } from '@/types/user'
import InvoiceTemplateModern from '@/components/pdf/InvoiceTemplateModern'
import InvoiceTemplateClassic from '@/components/pdf/InvoiceTemplateClassic'
import InvoiceTemplateMinimal from '@/components/pdf/InvoiceTemplateMinimal'
import InvoiceTemplateLegal from '@/components/pdf/InvoiceTemplateLegal'

export async function generateInvoicePDF(
  invoice: InvoiceWithLines,
  profile: UserProfile
): Promise<Buffer> {
  let element: React.ReactElement

  switch (invoice.template_id) {
    case 'classic':
      element = <InvoiceTemplateClassic invoice={invoice} profile={profile} />
      break
    case 'minimal':
      element = <InvoiceTemplateMinimal invoice={invoice} profile={profile} />
      break
    case 'legal':
      element = <InvoiceTemplateLegal invoice={invoice} profile={profile} />
      break
    case 'modern':
    default:
      element = <InvoiceTemplateModern invoice={invoice} profile={profile} />
      break
  }

  const buffer = await renderToBuffer(element)
  return Buffer.from(buffer)
}
