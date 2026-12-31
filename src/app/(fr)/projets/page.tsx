import { ProjectsPage } from "@/components/pages/projects-page"
import { pageMetadata } from "@/i18n/metadata"
import { getUi } from "@/i18n/ui"

const { metaTitle, metaDescription } = getUi("fr").projectsPage

export const metadata = pageMetadata({ locale: "fr", key: "projets", title: metaTitle, description: metaDescription })

export default function Page() {
  return <ProjectsPage locale="fr" />
}
