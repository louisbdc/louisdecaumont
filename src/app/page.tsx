import { HeaderPreview } from "@/components/header"
import { Hero } from "@/components/hero"
import { DeviceIntro } from "@/components/device-intro"
import { SelectedProjects } from "@/components/selected-projects"
import { ServicesSection } from "@/components/services-section"
import { JourneySection } from "@/components/journey-section"
import { MethodSection } from "@/components/method-section"
import { BlogSection } from "@/components/blog-section"
import { ContactSection } from "@/components/contact-section"

export default function Home() {
  return (
    <>
      <DeviceIntro>
        <HeaderPreview />
        <Hero />
      </DeviceIntro>
      <SelectedProjects />
      <ServicesSection />
      <JourneySection />
      <MethodSection />
      <BlogSection />
      <ContactSection />
    </>
  )
}
