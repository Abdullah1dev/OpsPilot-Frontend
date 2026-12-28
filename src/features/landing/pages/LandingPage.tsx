import { CapabilitiesSection } from '@/features/landing/components/CapabilitiesSection'
import { HeroSection } from '@/features/landing/components/HeroSection'
import { LandingFooter } from '@/features/landing/components/LandingFooter'
import { LandingNavbar } from '@/features/landing/components/LandingNavbar'
import { WorkflowSection } from '@/features/landing/components/WorkflowSection'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--app-canvas)] text-foreground">
      <LandingNavbar />
      <main>
        <HeroSection />
        <CapabilitiesSection />
        <WorkflowSection />
      </main>
      <LandingFooter />
    </div>
  )
}
