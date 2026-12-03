'use client';

import { useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';

import { reveal, revealWith } from '@/components/motion/reveal';
import { categories } from '@/config/pricing';
import { site } from '@/config/site';
import type { EnquiryErrors } from '@/lib/enquiries';
import { media } from '@/styles/media';
import {
  Eyebrow,
  Field,
  FieldLabel,
  Hint,
  Input,
  Pill,
  PrimaryButton,
  Section,
  SectionTitle,
  Select,
  Textarea,
} from '@/styles/primitives';

/** 09 — Project enquiry. Pills instead of dropdowns; honest submission feedback. */

const Wrap = styled(Section)`
  padding-top: ${({ theme }) => theme.sectionSpace};

  ${media.md} {
    padding-top: ${({ theme }) => theme.sectionSpace};
  }
`;

const Fields = styled.div`
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;

  ${media.ms} {
    margin-top: 28px;
    max-width: 680px;
    gap: 18px;
  }
`;

const Row = styled.div`
  display: flex;
  gap: 10px;
`;

const GroupLabel = styled.p`
  margin-bottom: 9px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.color.muted};
`;

const Pills = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
`;

const Segments = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
`;

const Segment = styled(Pill)`
  /* basis, not 0, so five bands wrap on a phone instead of crushing. */
  flex: 1 1 96px;
  justify-content: center;
  min-height: 46px;
  padding: 0 6px;
  border-radius: 12px;
  font-size: 12px;
`;

const Status = styled.div<{ $tone: 'error' | 'ok' }>`
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 12px;
  line-height: 1.5;

  ${({ theme, $tone }) =>
    $tone === 'ok'
      ? `border: 1px solid rgba(34,211,238,0.45); background: rgba(34,211,238,0.08); color: ${theme.color.cyanText};`
      : `border: 1px solid rgba(255,138,61,0.45); background: rgba(255,138,61,0.08); color: ${theme.color.goldText};`}
`;

const FieldError = styled.p`
  font-size: 11.5px;
  color: ${({ theme }) => theme.color.emberText};
`;

const interests = [
  { id: 'advise', label: 'Not sure — advise me' },
  ...categories.map((category) => ({ id: category.id, label: category.label })),
  { id: 'custom', label: 'Something bigger' },
];

type Phase = 'idle' | 'sending' | 'error' | 'sent';

export function EnquiryForm() {
  const [interest, setInterest] = useState('advise');
  // The last band is the "not sure" one: the honest default for a field nobody touched.
  const [budget, setBudget] = useState<string>(site.budgetBands[site.budgetBands.length - 1]);
  const [timeline, setTimeline] = useState<string>(site.timelines[0].id);
  const [phase, setPhase] = useState<Phase>('idle');
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [message, setMessage] = useState('');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === 'sending') return;

    const data = new FormData(event.currentTarget);
    const payload = {
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      description: String(data.get('description') ?? ''),
      interest,
      budget,
      timeline,
    };

    setPhase('sending');
    setErrors({});

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (response.ok && result.ok) {
        setPhase('sent');
        setMessage(result.message ?? 'Enquiry received.');
        return;
      }

      if (result.errors) setErrors(result.errors as EnquiryErrors);
      setPhase('error');
      setMessage(
        result.message ??
          'We could not send that. Please try again, or email us directly.',
      );
    } catch {
      setPhase('error');
      setMessage('Network error — nothing was sent. Your answers are still here, so try again.');
    }
  }

  return (
    <Wrap id="contact">
      <Eyebrow {...reveal()}>
        <span>09</span>
        <span data-rule aria-hidden="true" />
        <span>PROJECT ENQUIRY</span>
      </Eyebrow>

      <SectionTitle $size={28} {...revealWith({ marginTop: 14, lineHeight: 1.06 }, 70)}>
        Tell us what
        <br />
        you want built.
      </SectionTitle>

      <form onSubmit={onSubmit} noValidate>
        <Fields {...reveal(140)}>
          <Row>
            <Field>
              <FieldLabel htmlFor="c-name">NAME *</FieldLabel>
              <Input id="c-name" name="name" type="text" autoComplete="name" required placeholder="Your name" />
              {errors.name && <FieldError>{errors.name}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="c-email">EMAIL *</FieldLabel>
              <Input id="c-email" name="email" type="email" autoComplete="email" required placeholder="you@company" />
              {errors.email && <FieldError>{errors.email}</FieldError>}
            </Field>
          </Row>

          <div>
            <GroupLabel id="c-interest-label">WHAT DO YOU NEED?</GroupLabel>
            <Pills role="radiogroup" aria-labelledby="c-interest-label">
              {interests.map((item) => (
                <Pill
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={interest === item.id}
                  $on={interest === item.id}
                  onClick={() => setInterest(item.id)}
                >
                  {item.label}
                </Pill>
              ))}
            </Pills>
          </div>

          <div>
            <GroupLabel id="c-budget-label">BUDGET BAND</GroupLabel>
            <Segments role="radiogroup" aria-labelledby="c-budget-label">
              {site.budgetBands.map((band) => (
                <Segment
                  key={band}
                  type="button"
                  role="radio"
                  aria-checked={budget === band}
                  $on={budget === band}
                  $accent="#8B5CF6"
                  $onColor="#C4B5FD"
                  onClick={() => setBudget(band)}
                >
                  {band}
                </Segment>
              ))}
            </Segments>
          </div>

          <Row style={{ alignItems: 'flex-end' }}>
            <Field>
              <FieldLabel htmlFor="c-when">TIMELINE</FieldLabel>
              <Select id="c-when" name="timeline" value={timeline} onChange={(e) => setTimeline(e.target.value)}>
                {site.timelines.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Link
              href="/services"
              style={{
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                minHeight: 50,
                padding: '0 16px',
                borderRadius: 14,
                border: '1px solid rgba(244,247,251,0.18)',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#B6C2D4',
              }}
            >
              Fixed price?
            </Link>
          </Row>

          <Field>
            <FieldLabel htmlFor="c-desc">PROJECT DESCRIPTION *</FieldLabel>
            <Textarea
              id="c-desc"
              name="description"
              rows={3}
              required
              placeholder="What it is, who it is for, what has to be true for it to work."
            />
            {errors.description && <FieldError>{errors.description}</FieldError>}
          </Field>

          <PrimaryButton type="submit" disabled={phase === 'sending'}>
            {phase === 'sending' ? 'Sending…' : 'Send enquiry'}
          </PrimaryButton>

          {(phase === 'error' || phase === 'sent') && (
            <Status role="status" aria-live="polite" $tone={phase === 'sent' ? 'ok' : 'error'}>
              {message}
            </Status>
          )}

          {phase === 'idle' && (
            <Hint>
              Required fields are checked here and again on the server. Submitting charges nothing.
            </Hint>
          )}
        </Fields>
      </form>
    </Wrap>
  );
}
