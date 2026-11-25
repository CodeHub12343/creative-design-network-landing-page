import { Screen } from '@/components/layout/Screen';
import { About } from '@/components/sections/About';
import { Capabilities } from '@/components/sections/Capabilities';
import { Catalogue } from '@/components/sections/Catalogue';
import { EnquiryForm } from '@/components/sections/EnquiryForm';
import { FeaturedInnovation } from '@/components/sections/FeaturedInnovation';
import { FinalCta } from '@/components/sections/FinalCta';
import { Hero } from '@/components/sections/Hero';
import { Process } from '@/components/sections/Process';
import { WorkShowcase } from '@/components/sections/WorkShowcase';
import { Section } from '@/styles/primitives';

/** The landing page, in the order the canvas lays the sections out: 01 → 10. */
export default function HomePage() {
  return (
    <Screen>
      <Hero />
      <About />
      <Section id="services" style={{ paddingTop: 'var(--section-space)' }}>
        <Capabilities />
        <Catalogue preview />
      </Section>
      <WorkShowcase />
      <Process />
      <FeaturedInnovation />
      <EnquiryForm />
      <FinalCta />
    </Screen>
  );
}
