import type { Metadata } from 'next';

import { Screen } from '@/components/layout/Screen';
import { Capabilities } from '@/components/sections/Capabilities';
import { Catalogue } from '@/components/sections/Catalogue';
import { Body, Eyebrow, Glow, Section, SectionTitle } from '@/styles/primitives';

export const metadata: Metadata = {
  title: 'Services and pricing',
  description:
    'Four capabilities, one studio: websites and digital, brand and identity, product and app UI, motion and launch. Packaged services with stated turnarounds.',
};

export default function ServicesPage() {
  return (
    <Screen>
      <Section style={{ paddingTop: 32, overflow: 'hidden' }}>
        <Glow $color="rgba(255,138,61,0.16)" $size={420} $top="-150px" $right="-170px" aria-hidden="true" />

        <Eyebrow $color="#FFB375">
          <span>03 / 04</span>
          <span data-rule aria-hidden="true" />
          <span>WHAT WE DO</span>
        </Eyebrow>

        <SectionTitle $size={30} style={{ marginTop: 14, lineHeight: 1.08 }}>
          Four capabilities.
          <br />
          One studio.
        </SectionTitle>

        <Body $measure={310} style={{ marginTop: 12 }}>
          Packaged work with a known price and turnaround — or a scope we assess and quote.
        </Body>

        <Capabilities />
        <Catalogue />
      </Section>
    </Screen>
  );
}
