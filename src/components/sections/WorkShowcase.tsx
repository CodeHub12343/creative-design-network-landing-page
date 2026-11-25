'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';

import Image from 'next/image';

import { Mark } from '@/components/brand/Mark';
import { reveal, revealWith } from '@/components/motion/reveal';
import { ArrowRight } from '@/components/brand/NetworkLoop';
import { categories, type CategoryId } from '@/config/pricing';
import { projects } from '@/config/projects';
import { featuredInnovation } from '@/config/site';
import { container, media } from '@/styles/media';
import { Body, Eyebrow, Glow, hoverCard, Pill, SectionTitle } from '@/styles/primitives';

/**
 * 05 — Our work. A bleeding image band with an overlapping title card, then
 * staggered slots. Projects appear only once launched and cleared; the slots
 * are structure, not invented case studies.
 */

type Filter = 'all' | CategoryId;

const Wrap = styled.section`
  position: relative;
  padding: ${({ theme }) => theme.sectionSpace} 0 0;
  overflow: hidden;
`;

const Gutter = styled.div`
  position: relative;
  padding: 0 ${({ theme }) => theme.gutter};

  ${media.md} {
    ${container};
  }
`;

const Filters = styled.div`
  margin-top: 18px;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
`;

const Feature = styled.article`
  position: relative;
  margin-top: 22px;

  ${media.md} {
    ${container};
    margin-top: 48px;
  }

  /* Side by side only once both columns can be wide enough to be readable. */
  ${media.lg} {
    display: flex;
    flex-wrap: wrap;
    gap: 40px;
    align-items: center;
  }
`;

const ImageBand = styled.div`
  position: relative;
  aspect-ratio: 16 / 10;
  background: ${({ theme }) => theme.color.surface};
  border-top: 1px solid rgba(255, 194, 75, 0.3);
  border-bottom: 1px solid rgba(255, 194, 75, 0.3);
  overflow: hidden;

  /* The asset is already cropped to 16:10, so cover has nothing left to trim.
     Centred, because these are composed scenes balanced around the device. */
  img {
    object-fit: cover;
    object-position: center;
  }

  ${media.md} {
    border: 1px solid rgba(255, 194, 75, 0.3);
    border-radius: 22px;
  }

  ${media.lg} {
    flex: 1 1 54%;
    min-width: 0;
  }
`;

const TagScrim = styled.span`
  position: absolute;
  inset: 0 0 auto 0;
  height: 86px;
  background: linear-gradient(to bottom, rgba(5, 7, 13, 0.78) 0%, rgba(5, 7, 13, 0) 100%);
  pointer-events: none;
`;

const BandMark = styled.div`
  position: absolute;
  left: -40px;
  top: 0;
  opacity: 0.22;
`;

const BandTags = styled.div`
  position: absolute;
  left: ${({ theme }) => theme.gutter};
  top: 18px;
  display: flex;
  gap: 7px;

  span {
    padding: 5px 11px;
    border-radius: ${({ theme }) => theme.radius.pill};
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.14em;
  }

  span[data-featured] {
    background: ${({ theme }) => theme.color.gold};
    color: ${({ theme }) => theme.color.onGold};
  }

  span[data-status] {
    background: rgba(5, 7, 13, 0.7);
    border: 1px solid ${({ theme }) => theme.color.lineStrong};
    font-weight: 600;
    color: ${({ theme }) => theme.color.body};
  }
`;

const BandNote = styled.div`
  position: absolute;
  right: ${({ theme }) => theme.gutter};
  bottom: 16px;
  text-align: right;

  p {
    font-size: 10px;
    color: ${({ theme }) => theme.color.faint};
  }

  p[data-label] {
    font-weight: 600;
    letter-spacing: 0.14em;
    color: ${({ theme }) => theme.color.muted};
  }
`;

const TitleCard = styled.div`
  position: relative;
  margin: -34px ${({ theme }) => theme.gutter} 0;
  padding: 16px 18px 18px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.card};
  background: ${({ theme }) => theme.color.navy};

  ${media.md} {
    margin: -34px auto 0;
    max-width: 640px;
    padding: 22px 24px 24px;
  }

  ${media.lg} {
    flex: 1 1 38%;
    min-width: 0;
    margin: 0;
    max-width: none;
    padding: 24px 26px 26px;
  }
`;

const FeatureTitle = styled.h3`
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: 26px;
  line-height: 1.04;
  letter-spacing: -0.028em;

  ${media.md} {
    font-size: clamp(28px, 3.2vw, 40px);
    line-height: 1.08;
  }
`;

const MetaGrid = styled.dl`
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  div {
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(244, 247, 251, 0.04);
  }

  div[data-wide] {
    grid-column: span 2;
    background: rgba(255, 194, 75, 0.07);
    border: 1px solid rgba(255, 194, 75, 0.22);
  }

  div[data-plain] {
    background: rgba(244, 247, 251, 0.04);
    border: 0;
  }

  dt {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.12em;
    color: ${({ theme }) => theme.color.faint};
  }

  div[data-wide] dt {
    color: ${({ theme }) => theme.color.goldText};
  }

  dd {
    margin-top: 5px;
    font-size: 11.5px;
    line-height: 1.4;
    color: ${({ theme }) => theme.color.body};
  }

  div[data-wide] dd {
    color: ${({ theme }) => theme.color.goldText};
  }
`;

const CaseLink = styled(Link)`
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  padding: 0 18px;
  border: 1px solid ${({ theme }) => theme.color.gold};
  border-radius: ${({ theme }) => theme.radius.control};
  color: ${({ theme }) => theme.color.goldText};
  font-size: 13.5px;
  font-weight: 600;
`;

const QueueHead = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
`;

const Columns = styled.div`
  margin-top: 14px;
  display: flex;
  gap: 12px;
  align-items: flex-start;

  ${media.md} {
    margin-top: 24px;
    gap: 16px;
  }
`;

const Column = styled.div<{ $offset?: boolean }>`
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  ${({ $offset }) => $offset && 'margin-top: 28px;'}

  /* Desktop flattens the two staggered columns into one even row. */
  ${media.md} {
    display: contents;
  }
`;

const CtaLine = styled.p`
  margin-top: 22px;
  font-size: 12.5px;
  line-height: 1.6;
  color: ${({ theme }) => theme.color.body};

  strong {
    color: ${({ theme }) => theme.color.text};
    font-weight: 600;
  }
`;

const Empty = styled.p`
  margin-top: 16px;
  padding: 16px;
  border: 1px dashed ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 12.5px;
  color: ${({ theme }) => theme.color.muted};
`;

const Slot = styled.div<{ $tall?: boolean }>`
  box-sizing: border-box;
  padding: 12px;
  border: 1px dashed ${({ theme }) => theme.color.lineStrong};
  border-radius: 16px;
  background: rgba(244, 247, 251, 0.02);
  min-height: ${({ $tall }) => ($tall ? '186px' : '156px')};

  /* Two slots per row on tablet, three across on desktop. */
  ${media.md} {
    flex: 1 1 calc(50% - 8px);
    min-width: 0;
    min-height: 200px;
    padding: 18px;
  }

  ${media.lg} {
    flex-basis: calc(33.333% - 11px);
  }

  ${hoverCard};
`;

/** A real screenshot, cropped to the same 16:10 as the featured band. */
const SlotThumb = styled.span`
  position: relative;
  display: block;
  aspect-ratio: 16 / 10;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.color.lineSoft};
  background: ${({ theme }) => theme.color.fill};

  img {
    object-fit: cover;
    object-position: center;
  }
`;

const SlotImage = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  border-radius: 10px;
  background: ${({ theme }) => theme.color.fill};
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.color.faint};
`;

const Cta = styled(Link)`
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  padding: 0 20px;
  border-radius: ${({ theme }) => theme.radius.control};
  background: ${({ theme }) => theme.color.cyan};
  color: ${({ theme }) => theme.color.onCyan};
  font-size: 15px;
  font-weight: 600;

  &:hover {
    color: ${({ theme }) => theme.color.onCyan};
  }

  ${media.md} {
    max-width: 320px;
    min-height: 58px;
  }
`;

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...categories.map((category) => ({ id: category.id as Filter, label: category.short })),
];

export function WorkShowcase() {
  const [filter, setFilter] = useState<Filter>('all');

  const shown = useMemo(
    () => projects.filter((project) => filter === 'all' || project.category === filter),
    [filter],
  );

  const left = shown.filter((_, index) => index % 2 === 0);
  const right = shown.filter((_, index) => index % 2 === 1);

  return (
    <Wrap>
      <Glow $color="rgba(255,194,75,0.14)" $size={420} $top="380px" $right="-190px" aria-hidden="true" />

      <Gutter {...reveal()}>
        <Eyebrow $color="#FFD98A">
          <span>05</span>
          <span data-rule aria-hidden="true" />
          <span>OUR WORK</span>
        </Eyebrow>
        <SectionTitle $size={32} style={{ marginTop: 14, lineHeight: 1.04 }}>
          Built,
          <br />
          not mocked up.
        </SectionTitle>
        <Body $measure={320} $size={13.5} style={{ marginTop: 12 }}>
          The best way to show what we do is what we have actually built — products, platforms and
          experiences, not mock-ups.
        </Body>

        <Filters role="group" aria-label="Filter work by category">
          {filters.map((item) => (
            <Pill
              key={item.id}
              type="button"
              $on={filter === item.id}
              $accent="#FFC24B"
              $onColor="#FFD98A"
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </Pill>
          ))}
        </Filters>
      </Gutter>

      <Feature {...reveal(80)}>
        <ImageBand>
          {featuredInnovation.image ? (
            <>
              <Image
                src={featuredInnovation.image}
                alt={`The ${featuredInnovation.name} website`}
                fill
                sizes="(min-width: 1280px) 620px, (min-width: 1024px) 50vw, (min-width: 768px) 90vw, 100vw"
              />
              {/* Keeps the tags legible over whatever the screenshot's top edge is. */}
              <TagScrim aria-hidden="true" />
            </>
          ) : (
            <>
              <BandMark aria-hidden="true">
                <Mark width={340} mono="#FFC24B" strokeWidth={5} nodes={false} glow opacity={1} />
              </BandMark>
              <BandNote>
                <p data-label>[FEATURED PROJECT IMAGE]</p>
                <p>16:10, real asset, responsive</p>
              </BandNote>
            </>
          )}
          <BandTags>
            <span data-featured>FEATURED</span>
            <span data-status>{featuredInnovation.status}</span>
          </BandTags>
        </ImageBand>

        <TitleCard>
          <FeatureTitle>{featuredInnovation.name}</FeatureTitle>
          <p style={{ marginTop: 12, fontSize: 12.5, lineHeight: 1.55, color: '#B6C2D4' }}>
            {featuredInnovation.summary}
          </p>

          <MetaGrid>
            <div data-wide data-plain>
              <dt>CDN&rsquo;S ROLE</dt>
              <dd>{featuredInnovation.role}</dd>
            </div>
            <div data-wide data-plain>
              <dt>SERVICES</dt>
              <dd>{featuredInnovation.services}</dd>
            </div>
          </MetaGrid>

          {/* The live site is verified, so it is a real link. No Kickstarter
              CTA until that URL is approved. */}
          <CaseLink href={featuredInnovation.siteUrl} target="_blank" rel="noreferrer noopener">
            Visit sphereofkings.com
            <ArrowRight color="#FFD98A" />
          </CaseLink>
          {!featuredInnovation.campaignUrl && (
            <p style={{ marginTop: 10, fontSize: 11, lineHeight: 1.5, color: '#6E7C92' }}>
              The Kickstarter link appears here once the campaign URL is approved.
            </p>
          )}
        </TitleCard>
      </Feature>

      <Gutter {...revealWith({ marginTop: 24 })}>
        <QueueHead>
          <h3 style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.16em', color: '#7FE9FF' }}>
            NEXT IN THE QUEUE
          </h3>
          <p style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: '0.1em', color: '#6E7C92' }}>
            {shown.length} {shown.length === 1 ? 'SLOT' : 'SLOTS'}
          </p>
        </QueueHead>

        {shown.length === 0 && (
          <Empty>Nothing in this category yet — the queue above is what is in build.</Empty>
        )}

        <Columns>
          {[left, right].map((column, columnIndex) => (
            <Column key={columnIndex} $offset={columnIndex === 1}>
              {column.map((project) => (
                <Slot key={project.id} $tall={project.tall} style={{ order: shown.indexOf(project) }}>
                  {project.image ? (
                    <SlotThumb>
                      <Image
                        src={project.image}
                        alt={`The ${project.name ?? 'project'} website`}
                        fill
                        sizes="(min-width: 1024px) 320px, (min-width: 768px) 44vw, 46vw"
                      />
                    </SlotThumb>
                  ) : (
                    <SlotImage aria-hidden="true">IMAGE</SlotImage>
                  )}
                  <p
                    style={{
                      marginTop: 11,
                      fontSize: 9.5,
                      fontWeight: 600,
                      letterSpacing: '0.14em',
                      color: '#7FE9FF',
                    }}
                  >
                    {project.category.toUpperCase()}
                  </p>
                  <h4
                    style={{
                      marginTop: 6,
                      fontFamily: "'Space Grotesk', Inter, sans-serif",
                      fontWeight: 500,
                      fontSize: 15,
                      lineHeight: 1.2,
                      color: '#B6C2D4',
                    }}
                  >
                    {project.name ?? '[PROJECT TITLE]'}
                  </h4>
                  <p style={{ marginTop: 6, fontSize: 11, lineHeight: 1.45, color: '#6E7C92' }}>
                    {project.status}
                  </p>
                </Slot>
              ))}
            </Column>
          ))}
        </Columns>

        <CtaLine>
          <strong>Be the next one.</strong> Have an idea, business or product that needs creative
          thinking and engineering? Let&rsquo;s make it real.
        </CtaLine>

        <Cta href="/order" {...reveal()}>
          Start your project
          <ArrowRight color="#04121A" />
        </Cta>
      </Gutter>
    </Wrap>
  );
}
