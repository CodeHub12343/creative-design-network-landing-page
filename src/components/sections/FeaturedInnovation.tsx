'use client';

import styled from 'styled-components';

import Image from 'next/image';

import { reveal } from '@/components/motion/reveal';
import { featuredInnovation } from '@/config/site';
import { container, media } from '@/styles/media';
import { BleedSection, Eyebrow } from '@/styles/primitives';

/**
 * 08 — Featured innovation. A configurable slot: the campaign CTA stays
 * disabled until `campaignUrl` holds a verified link, and nothing about the
 * project is written here that the owner has not supplied.
 */

const Band = styled(BleedSection)`
  margin-top: ${({ theme }) => theme.sectionSpace};
  padding: clamp(32px, 7vw, 48px) ${({ theme }) => theme.gutter};
  background: linear-gradient(
    150deg,
    rgba(255, 138, 61, 0.18) 0%,
    rgba(139, 92, 246, 0.1) 45%,
    rgba(5, 7, 13, 0) 80%
  );
  border-bottom: 1px solid rgba(255, 138, 61, 0.28);

  ${media.md} {
    padding: clamp(56px, 6vw, 88px) 0;
  }
`;

const Inner = styled.div`
  ${media.md} {
    ${container};
    display: flex;
    flex-wrap: wrap;
    gap: 28px;
    align-items: center;
  }

  ${media.lg} {
    gap: 40px;
  }
`;

/** Only shown from tablet up, where the desktop artboard gives it a column. */
const ImageSlot = styled.div`
  display: none;

  /* This slot is near-square, so a centred crop keeps the device rather than
     filling the frame with the scene's empty left side. */
  img {
    object-fit: cover;
    object-position: center;
  }

  ${media.md} {
    position: relative;
    display: flex;
    flex: 1 1 230px;
    min-width: 0;
    height: 260px;
    overflow: hidden;
    border-radius: 22px;
    background: ${({ theme }) => theme.color.surface};
    border: 1px solid ${({ theme }) => theme.color.line};
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }

  p {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: ${({ theme }) => theme.color.muted};
  }

  p[data-note] {
    font-weight: 400;
    letter-spacing: 0;
    font-size: 12px;
    color: ${({ theme }) => theme.color.faint};
  }

  ${media.lg} {
    flex-basis: 320px;
    height: 300px;
  }
`;

const Copy = styled.div`
  position: relative;

  ${media.md} {
    flex: 999 1 320px;
    min-width: 0;
  }

  ${media.lg} {
    flex-basis: 420px;
  }
`;

const Arcs = styled.svg`
  position: absolute;
  right: -60px;
  top: -20px;
  opacity: 0.5;
  pointer-events: none;
`;

const Title = styled.h2`
  position: relative;
  margin-top: 14px;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: 30px;
  line-height: 1.04;
  letter-spacing: -0.03em;

  ${media.md} {
    margin-top: 16px;
    font-size: clamp(28px, 3.2vw, 40px);
    line-height: 1.08;
  }
`;

const Summary = styled.p`
  position: relative;
  margin-top: 12px;
  max-width: 260px;
  font-size: 12.5px;
  line-height: 1.55;
  color: ${({ theme }) => theme.color.body};

  ${media.md} {
    margin-top: 16px;
    max-width: 620px;
    font-size: 15px;
    line-height: 1.65;
  }
`;

const CampaignButton = styled.a<{ $enabled: boolean }>`
  position: relative;
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 50px;
  padding: 0 18px;
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 14px;
  font-weight: 600;

  ${({ theme, $enabled }) =>
    $enabled
      ? `background: ${theme.color.gold}; color: ${theme.color.onGold}; border: 1px solid ${theme.color.gold};`
      : `background: transparent; border: 1px solid rgba(255,194,75,0.4); color: rgba(255,217,138,0.55); pointer-events: none;`}
`;

const Note = styled.p`
  position: relative;
  margin-top: 10px;
  font-size: 11px;
  line-height: 1.5;
  color: ${({ theme }) => theme.color.muted};
`;

export function FeaturedInnovation() {
  if (!featuredInnovation.enabled) return null;

  const live = Boolean(featuredInnovation.campaignUrl);

  return (
    <Band aria-labelledby="featured-title">
      <Arcs width="260" height="200" viewBox="0 0 260 200" aria-hidden="true">
        <path d="M-10 170 C70 170, 90 20, 200 20" fill="none" stroke="rgba(255,194,75,0.35)" strokeWidth={1.4} />
        <path d="M-10 190 C90 190, 110 50, 230 50" fill="none" stroke="rgba(255,138,61,0.3)" strokeWidth={1.4} />
        <circle cx="200" cy="20" r="4" fill="#FFC24B" />
        <circle cx="230" cy="50" r="3" fill="#FF8A3D" />
      </Arcs>

      <Inner>
        <ImageSlot {...reveal()}>
          {featuredInnovation.image ? (
            <Image
              src={featuredInnovation.image}
              alt={`The ${featuredInnovation.name} website`}
              fill
              sizes="(min-width: 1280px) 420px, (min-width: 768px) 32vw, 0px"
            />
          ) : (
            <>
              <p>[FEATURED PROJECT IMAGE]</p>
              <p data-note>Real asset, served responsively</p>
            </>
          )}
        </ImageSlot>

        <Copy {...reveal(120)}>
      <Eyebrow $color="#FFD98A" style={{ position: 'relative' }}>
        <span>08</span>
        <span data-rule aria-hidden="true" />
        <span>FEATURED INNOVATION</span>
      </Eyebrow>

      <Title id="featured-title">{featuredInnovation.name}</Title>

      <Summary>{featuredInnovation.summary}</Summary>

      {/*
        The project site is live and verified, so that is the real call to
        action. The Kickstarter button only replaces it once an approved
        campaign URL is set — no button ever points at a link we do not have.
      */}
      {live ? (
        <CampaignButton
          href={featuredInnovation.campaignUrl as string}
          target="_blank"
          rel="noreferrer noopener"
          $enabled
        >
          Back it on Kickstarter
          <span style={{ fontSize: 9.5, letterSpacing: '0.12em' }}>OPENS KICKSTARTER</span>
        </CampaignButton>
      ) : (
        <CampaignButton
          href={featuredInnovation.siteUrl}
          target="_blank"
          rel="noreferrer noopener"
          aria-describedby="campaign-note"
          $enabled
        >
          Visit the project
          <span style={{ fontSize: 9.5, letterSpacing: '0.12em' }}>SPHEREOFKINGS.COM</span>
        </CampaignButton>
      )}

      <Note id="campaign-note">
        {live
          ? 'A configurable slot — swap in any future innovation. The service business never depends on it.'
          : 'The Kickstarter campaign is not open yet; this button becomes “Back it on Kickstarter” once the campaign URL is set.'}
      </Note>
        </Copy>
      </Inner>
    </Band>
  );
}
