import { ServicesPage } from "@/components/pages/services-page"
import { pageMetadata } from "@/i18n/metadata"
import { getUi } from "@/i18n/ui"

const { metaTitle, metaDescription } = getUi("fr").servicesPage

export const metadata = pageMetadata({ locale: "fr", key: "services", title: metaTitle, description: metaDescription })

export default function Page() {
  return <ServicesPage locale="fr" />
}
