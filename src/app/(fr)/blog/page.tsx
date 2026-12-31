import { BlogPage } from "@/components/pages/blog-page"
import { pageMetadata } from "@/i18n/metadata"
import { getUi } from "@/i18n/ui"

const { metaTitle, metaDescription } = getUi("fr").blogPage

export const metadata = pageMetadata({ locale: "fr", key: "blog", title: metaTitle, description: metaDescription })

export default function Page() {
  return <BlogPage locale="fr" />
}
