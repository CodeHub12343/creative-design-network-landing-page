'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import styled, { keyframes } from 'styled-components';

import { ArrowLeft, ArrowRight } from '@/components/brand/NetworkLoop';
import { usePaymentStatus } from '@/components/payments/usePaymentStatus';
import { getCategory, services } from '@/config/pricing';
import { site } from '@/config/site';
import { money } from '@/lib/money';
import { defaultPlanId, plansFor, scheduleFor } from '@/lib/payments';
import type { FieldErrors } from '@/lib/order-types';
import { validateOrder } from '@/lib/order-types';
import { focusedColumn, media } from '@/styles/media';
import {
  Field,
  FieldLabel,
  Glow,
  Hint,
  Input,
  Pill,
  Rail,
  Textarea,
} from '@/styles/primitives';

/**
 * The order flow: service → package → extras → brief → review → submit.
 *
 * This is a wizard, not a long page, so it does not use the landing page's
 * scroll reveal — each step is a screenful. Motion here marks the *change of
 * step* instead: the panel slides in from the side you are travelling, the
 * trail fills, the step number and title re-animate, and the running total
 * lifts whenever it changes.
 */

const stepIn = keyframes`
  from {
    opacity: 0;
    transform: translate3d(var(--step-from, 26px), 0, 0);
  }
  to {
    opacity: 1;
    transform: none;
  }
`;

const titleIn = keyframes`
  from { opacity: 0; transform: translate3d(0, 10px, 0); }
  to { opacity: 1; transform: none; }
`;

const totalIn = keyframes`
  from { opacity: 0.4; transform: translate3d(0, 7px, 0); }
  to { opacity: 1; transform: none; }
`;

/** Wraps a step's body. Remounted on every step change, so it replays. */
const StepPanel = styled.div<{ $dir: 1 | -1 }>`
  --step-from: ${({ $dir }) => ($dir === 1 ? '26px' : '-26px')};
  animation: ${stepIn} 420ms ${({ theme }) => theme.motion.ease} both;
`;

const Wrap = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow: hidden;

  /* No desktop artboard for the order flow: it stays a focused column. */
  ${media.ms} {
    ${focusedColumn};
    min-height: 100vh;
  }
`;

const Head = styled.header`
  position: relative;
  flex-shrink: 0;
  padding: 16px ${({ theme }) => theme.gutter} 0;
`;

const HeadRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Exit = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.color.body};
`;

const StepBadge = styled.span`
  padding: 5px 11px;
  border-radius: ${({ theme }) => theme.radius.pill};
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(34, 211, 238, 0.3);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: ${({ theme }) => theme.color.cyanText};
`;

const TitleRow = styled.div`
  margin-top: 10px;
  display: flex;
  align-items: flex-start;
  gap: 14px;
`;

const BigNumber = styled.span`
  animation: ${titleIn} 420ms ${({ theme }) => theme.motion.ease} both;
  font-family: ${({ theme }) => theme.font.display};
  font-size: 44px;
  font-weight: 700;
  line-height: 0.86;
  letter-spacing: -0.04em;
  color: rgba(34, 211, 238, 0.28);
`;

const StepTitle = styled.h1`
  animation: ${titleIn} 420ms ${({ theme }) => theme.motion.ease} 60ms both;
  font-family: ${({ theme }) => theme.font.display};
  font-weight: 600;
  font-size: 26px;
  line-height: 1.04;
  letter-spacing: -0.028em;
`;

const Trail = styled.ol`
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 6px;

  li[data-step] {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  li[data-line] {
    flex: 1 1 0;
    min-width: 8px;
    height: 1px;
    background: ${({ theme }) => theme.color.lineStrong};
  }

  span[data-rule] {
    position: relative;
    width: 8px;
    height: 1px;
    background: ${({ theme }) => theme.color.lineStrong};
  }

  span[data-rule]::after {
    content: '';
    position: absolute;
    inset: 0;
    background: ${({ theme }) => theme.color.cyan};
    transform: scaleX(var(--filled, 0));
    transform-origin: left;
    transition: transform 420ms ${({ theme }) => theme.motion.ease};
  }
`;

const Dot = styled.span<{ $done: boolean }>`
  width: 9px;
  height: 9px;
  border-radius: 50%;
  box-sizing: border-box;
  transition: background ${({ theme }) => theme.motion.hover},
    border-color ${({ theme }) => theme.motion.hover},
    box-shadow ${({ theme }) => theme.motion.hover};
  box-shadow: ${({ $done }) => ($done ? '0 0 0 4px rgba(34,211,238,0.14)' : 'none')};
  ${({ theme, $done }) =>
    $done ? `background: ${theme.color.cyan};` : 'background: transparent; border: 1.5px solid rgba(244,247,251,0.3);'}
`;

const TrailLabel = styled.span<{ $done: boolean }>`
  transition: color ${({ theme }) => theme.motion.hover};
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: ${({ theme, $done }) => ($done ? theme.color.cyanText : theme.color.faint)};
`;

const Body = styled.div`
  position: relative;
  flex-grow: 1;
  padding: ${({ theme }) => theme.blockSpace} 0 0;
`;

const Gutter = styled.div`
  padding: 0 ${({ theme }) => theme.gutter};
`;

const GroupLabel = styled.p<{ $color?: string }>`
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: ${({ theme, $color }) => $color ?? theme.color.muted};
`;

const ServiceCard = styled.button<{ $on: boolean }>`
  width: 176px;
  box-sizing: border-box;
  text-align: left;
  padding: 14px;
  border-radius: 18px;
  cursor: pointer;
  color: ${({ theme }) => theme.color.text};
  transition: transform ${({ theme }) => theme.motion.hover},
    border-color ${({ theme }) => theme.motion.hover},
    background ${({ theme }) => theme.motion.hover},
    box-shadow ${({ theme }) => theme.motion.hover};

  &:hover {
    transform: translateY(-3px);
    border-color: ${({ theme }) => theme.color.cyan};
    box-shadow: 0 18px 36px -24px rgba(34, 211, 238, 0.7);
  }

  &:active {
    transform: scale(0.985);
  }

  ${({ theme, $on }) =>
    $on
      ? `border: 1px solid ${theme.color.cyan}; background: rgba(34,211,238,0.10);`
      : `border: 1px solid ${theme.color.lineStrong}; background: ${theme.color.navy};`}

  span {
    display: block;
  }

  span[data-cat] {
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: ${({ theme }) => theme.color.cyanText};
  }

  span[data-name] {
    margin-top: 7px;
    font-family: ${({ theme }) => theme.font.display};
    font-size: 15.5px;
    font-weight: 500;
    line-height: 1.16;
  }

  span[data-price] {
    margin-top: 9px;
    font-family: ${({ theme }) => theme.font.display};
    font-size: 19px;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  span[data-turn] {
    margin-top: 5px;
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.1em;
    color: ${({ theme }) => theme.color.faint};
  }
`;

const Tabs = styled.div`
  margin-top: 11px;
  display: flex;
  gap: 6px;
  padding: 5px;
  border-radius: ${({ theme }) => theme.radius.control};
  background: ${({ theme }) => theme.color.fill};
`;

const Tab = styled.button<{ $on: boolean }>`
  flex: 1 1 0;
  min-width: 0;
  min-height: 44px;
  border: 0;
  border-radius: 10px;
  font-size: 12.5px;
  cursor: pointer;
  transition: background ${({ theme }) => theme.motion.hover},
    color ${({ theme }) => theme.motion.hover};
  ${({ theme, $on }) =>
    $on
      ? `background: ${theme.color.cyan}; color: ${theme.color.onCyan}; font-weight: 600;`
      : `background: transparent; color: ${theme.color.body}; font-weight: 500;`}
`;

const Panel = styled.div`
  animation: ${titleIn} 360ms ${({ theme }) => theme.motion.ease} both;
  margin-top: 12px;
  padding: 15px 16px 16px;
  border: 1px solid rgba(34, 211, 238, 0.3);
  border-radius: 18px;
  background: rgba(34, 211, 238, 0.06);
`;

const Chips = styled.div`
  margin-top: 11px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Chip = styled.button<{ $on: boolean; $accent?: string }>`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radius.pill};
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: transform ${({ theme }) => theme.motion.micro},
    border-color ${({ theme }) => theme.motion.micro},
    background ${({ theme }) => theme.motion.micro};

  &:hover {
    transform: translateY(-1px);
  }

  &:active {
    transform: scale(0.97);
  }

  ${({ theme, $on, $accent = theme.color.ember }) =>
    $on
      ? `border: 1px solid ${$accent}; background: ${$accent}1F; color: ${theme.color.text};`
      : `border: 1px solid rgba(244,247,251,0.16); background: transparent; color: ${theme.color.body};`}

  span[data-sign] {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    box-sizing: border-box;
    font-size: 11px;
    font-weight: 700;
    ${({ theme, $on }) =>
      $on
        ? `background: ${theme.color.ember}; color: ${theme.color.onEmber};`
        : `border: 1px solid rgba(244,247,251,0.3); color: ${theme.color.muted};`}
  }

  span[data-price] {
    font-weight: 600;
    color: ${({ theme }) => theme.color.goldText};
  }
`;

const Receipt = styled.div`
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.card};
  overflow: hidden;
  background: ${({ theme }) => theme.color.navy};
`;

const ReceiptHead = styled.div`
  padding: 15px 18px;
  border-bottom: 1px dashed ${({ theme }) => theme.color.lineStrong};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const ReceiptRows = styled.dl`
  padding: 6px 18px 16px;

  div[data-row] {
    display: flex;
    justify-content: space-between;
    gap: 14px;
    padding: 10px 0;
    border-bottom: 1px solid rgba(244, 247, 251, 0.07);
  }

  dt {
    font-size: 12px;
    color: ${({ theme }) => theme.color.muted};
  }

  dd {
    font-size: 12.5px;
    font-weight: 500;
    text-align: right;
    color: ${({ theme }) => theme.color.text};
  }

  div[data-total] {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 14px;
    padding-top: 13px;
  }

  div[data-total] dt {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.14em;
  }

  div[data-total] dd {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 24px;
    font-weight: 600;
    letter-spacing: -0.025em;
  }
`;

const IntegrationNote = styled.div`
  margin-top: ${({ theme }) => theme.blockSpace};
  padding: 15px 16px;
  border: 1px solid rgba(255, 138, 61, 0.4);
  border-radius: 16px;
  background: rgba(255, 138, 61, 0.07);

  p {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: ${({ theme }) => theme.color.emberText};
  }

  ul {
    margin-top: 10px;
    padding-left: 16px;
    list-style: disc;
    font-size: 12px;
    line-height: 1.6;
    color: ${({ theme }) => theme.color.goldText};
  }

  p[data-foot] {
    margin-top: 10px;
    font-size: 11px;
    font-weight: 400;
    letter-spacing: 0;
    line-height: 1.5;
  }
`;

const Consent = styled.div`
  display: flex;
  gap: 11px;
  align-items: flex-start;
  padding: 13px 14px;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.control};

  input {
    margin: 2px 0 0;
    width: 20px;
    height: 20px;
    accent-color: ${({ theme }) => theme.color.cyan};
    flex-shrink: 0;
  }

  label {
    font-size: 12px;
    line-height: 1.5;
    color: ${({ theme }) => theme.color.body};
  }
`;

const Bar = styled.div`
  position: sticky;
  bottom: 0;
  flex-shrink: 0;
  padding: 13px ${({ theme }) => theme.gutter} 18px;
  border-top: 1px solid ${({ theme }) => theme.color.lineStrong};
  background: rgba(10, 18, 38, 0.94);
  backdrop-filter: blur(8px);
`;

const BarRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;

  p[data-breakdown] {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.14em;
    color: ${({ theme }) => theme.color.muted};
  }

  p[data-total] {
    animation: ${totalIn} 320ms ${({ theme }) => theme.motion.ease} both;
    font-family: ${({ theme }) => theme.font.display};
    font-size: 24px;
    font-weight: 600;
    letter-spacing: -0.025em;
  }
`;

const BarActions = styled.div`
  margin-top: 11px;
  display: flex;
  gap: 10px;
`;

const BackButton = styled.button`
  width: 54px;
  min-height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid ${({ theme }) => theme.color.lineStrong};
  border-radius: ${({ theme }) => theme.radius.control};
  background: transparent;
  cursor: pointer;
  transition: transform ${({ theme }) => theme.motion.hover},
    border-color ${({ theme }) => theme.motion.hover};

  &:hover {
    transform: translateX(-3px);
    border-color: ${({ theme }) => theme.color.cyanText};
  }
`;

const NextButton = styled.button<{ $submit?: boolean }>`
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 54px;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.control};
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: transform ${({ theme }) => theme.motion.hover},
    box-shadow ${({ theme }) => theme.motion.hover},
    opacity ${({ theme }) => theme.motion.micro};

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 16px 32px -20px rgba(34, 211, 238, 0.75);
  }

  &:active:not(:disabled) {
    transform: scale(0.985);
  }

  ${({ theme, $submit }) =>
    $submit
      ? `background: ${theme.color.ember}; color: ${theme.color.onEmber};`
      : `background: ${theme.color.cyan}; color: ${theme.color.onCyan};`}

  &:disabled {
    opacity: 0.5;
    cursor: wait;
  }
`;

const Problem = styled.div`
  animation: ${titleIn} 320ms ${({ theme }) => theme.motion.ease} both;
  margin-top: 11px;
  padding: 12px 14px;
  border: 1px solid rgba(255, 138, 61, 0.45);
  border-radius: ${({ theme }) => theme.radius.control};
  background: rgba(255, 138, 61, 0.08);
  font-size: 12px;
  line-height: 1.5;
  color: ${({ theme }) => theme.color.goldText};
`;

const FieldError = styled.p`
  font-size: 11.5px;
  color: ${({ theme }) => theme.color.emberText};
`;

/** The instalments under the chosen plan, shown before anything is submitted. */
const PlanRows = styled.ul`
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 11px 13px;
    border: 1px solid ${({ theme }) => theme.color.lineSoft};
    border-radius: ${({ theme }) => theme.radius.chip};
  }

  span[data-l] {
    font-size: 12.5px;
    font-weight: 600;
    color: ${({ theme }) => theme.color.text};
  }

  span[data-d] {
    display: block;
    margin-top: 2px;
    font-size: 11px;
    font-weight: 400;
    color: ${({ theme }) => theme.color.faint};
  }

  span[data-a] {
    font-family: ${({ theme }) => theme.font.display};
    font-size: 16px;
    font-weight: 600;
    color: ${({ theme }) => theme.color.cyanText};
  }
`;

const titles = ['Build your order', 'Tell us about it', 'Review and submit'];
const trail = ['Service', 'Brief', 'Review'];

export function OrderFlow() {
  const params = useSearchParams();
  const router = useRouter();
  /* Null until the server answers; no payment claim is made before then. */
  const { live: cardsLive } = usePaymentStatus();

  const initialService =
    services.find((service) => service.slug === params.get('service')) ?? services[0];

  const [step, setStep] = useState(1);
  /* Which way the last move went, so the panel slides in from that side. */
  const [dir, setDir] = useState<1 | -1>(1);
  const [serviceSlug, setServiceSlug] = useState(initialService.slug);
  const [packageId, setPackageId] = useState<string | null>(
    params.get('package') ?? initialService.packages[1]?.id ?? null,
  );
  const [extraIds, setExtraIds] = useState<string[]>(
    params.get('extras')?.split(',').filter(Boolean) ?? ['copy'],
  );
  const [timeline, setTimeline] = useState<string>(site.timelines[0].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brief, setBrief] = useState('');
  const [consent, setConsent] = useState(false);
  /* Null until the customer picks one; the default for the price is used meanwhile. */
  const [planChoice, setPlanChoice] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  /* Stable for the life of this flow, so a retry cannot create a second order. */
  const [idempotencyKey] = useState(() =>
    globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `k-${Date.now()}-${Math.random()}`,
  );

  const service = services.find((item) => item.slug === serviceSlug) ?? services[0];
  const quoteOnly = service.packages.length === 0;
  const active = service.packages.find((pkg) => pkg.id === packageId) ?? service.packages[1] ?? service.packages[0];

  const extrasTotal = service.extras
    .filter((extra) => extraIds.includes(extra.id))
    .reduce((sum, extra) => sum + extra.price, 0);
  const total = quoteOnly || !active ? null : active.price + extrasTotal;

  /*
   * The plans this total qualifies for, and the schedule for the chosen one.
   * Both come from the same functions the server uses, so what is shown here
   * is what gets stored, so this page never does its own money arithmetic.
   */
  const eligiblePlans = useMemo(() => plansFor(total), [total]);
  const activePlanId = useMemo(() => {
    if (planChoice && eligiblePlans.some((plan) => plan.id === planChoice)) return planChoice;
    return defaultPlanId(total);
  }, [planChoice, eligiblePlans, total]);
  const schedule = useMemo(() => scheduleFor(activePlanId, total), [activePlanId, total]);
  const activePlan = eligiblePlans.find((plan) => plan.id === activePlanId) ?? null;

  const chosenExtras = useMemo(
    () => service.extras.filter((extra) => extraIds.includes(extra.id)).map((extra) => extra.name),
    [service.extras, extraIds],
  );

  function goToStep(next: number) {
    setDir(next >= step ? 1 : -1);
    setStep(next);
  }

  function pickService(slug: string) {
    const next = services.find((item) => item.slug === slug);
    setServiceSlug(slug);
    setPackageId(next?.packages[1]?.id ?? next?.packages[0]?.id ?? null);
  }

  function toggleExtra(id: string) {
    setExtraIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  async function submit() {
    const payload = {
      name,
      email,
      serviceSlug,
      packageId: quoteOnly ? null : active?.id ?? null,
      extraIds,
      timeline,
      brief,
      consent,
      paymentPlanId: activePlanId,
      idempotencyKey,
    };

    const found = validateOrder(payload);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setProblem('Some details are missing — step back and check the highlighted fields.');
      goToStep(2);
      return;
    }

    setSending(true);
    setProblem(null);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (response.ok && result.ok && result.reference) {
        const pending = result.notificationPending ? '&pending=1' : '';
        router.push(`/order/confirmation?ref=${encodeURIComponent(result.reference)}${pending}`);
        return;
      }

      if (response.status === 429) {
        setProblem(result.message ?? 'Too many submissions. Please wait a moment and try again.');
        return;
      }

      if (result.errors) {
        setErrors(result.errors as FieldErrors);
        goToStep(2);
      }
      setProblem(result.message ?? 'The order was not submitted. Nothing has been sent.');
    } catch {
      setProblem('Network error — the order was not submitted. Your answers are still here.');
    } finally {
      setSending(false);
    }
  }

  return (
    <Wrap>
      <Glow $color="rgba(139,92,246,0.22)" $size={420} $top="-150px" $right="-160px" aria-hidden="true" />

      <Head>
        <HeadRow>
          <Exit href="/">
            <ArrowLeft color="#B6C2D4" width={15} />
            EXIT
          </Exit>
          <StepBadge>STEP {step} OF 3</StepBadge>
        </HeadRow>

        <TitleRow>
          <BigNumber key={`n${step}`} aria-hidden="true">
            0{step}
          </BigNumber>
          <StepTitle key={`t${step}`}>{titles[step - 1]}</StepTitle>
        </TitleRow>

        <Trail>
          {trail.map((label, index) => (
            <li key={label} data-step>
              <Dot $done={index + 1 <= step} aria-hidden="true" />
              <TrailLabel $done={index + 1 <= step}>{label}</TrailLabel>
              {index < trail.length - 1 && (
                <span
                  data-rule
                  aria-hidden="true"
                  style={{ ['--filled' as string]: index + 1 < step ? 1 : 0 }}
                />
              )}
            </li>
          ))}
        </Trail>
      </Head>

      <Body>
        {step === 1 && (
          <StepPanel key="step-1" $dir={dir}>
            <Gutter>
              <GroupLabel id="svc-label">PICK A SERVICE</GroupLabel>
            </Gutter>
            <Gutter>
              <Rail role="radiogroup" aria-labelledby="svc-label" style={{ marginTop: 11 }}>
              {services.map((item) => (
                <li key={item.slug}>
                  <ServiceCard
                    type="button"
                    role="radio"
                    aria-checked={item.slug === serviceSlug}
                    $on={item.slug === serviceSlug}
                    onClick={() => pickService(item.slug)}
                  >
                    <span data-cat>{getCategory(item.category).short.toUpperCase()}</span>
                    <span data-name>{item.name}</span>
                    <span data-price>{item.from === null ? 'Quote' : `from ${money(item.from)}`}</span>
                    <span data-turn>{item.turnaround}</span>
                  </ServiceCard>
                  </li>
                ))}
              </Rail>
            </Gutter>

            <Gutter style={{ paddingTop: 'var(--block-space)' }}>
              {!quoteOnly && active && (
                <>
                  <GroupLabel id="pkg-label" $color="#7FE9FF">
                    PACKAGE
                  </GroupLabel>
                  <Tabs role="radiogroup" aria-labelledby="pkg-label">
                    {service.packages.map((pkg) => (
                      <Tab
                        key={pkg.id}
                        type="button"
                        role="radio"
                        aria-checked={pkg.id === active.id}
                        $on={pkg.id === active.id}
                        onClick={() => setPackageId(pkg.id)}
                      >
                        {pkg.name}
                      </Tab>
                    ))}
                  </Tabs>

                  <Panel>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
                      <h2
                        style={{
                          fontFamily: "'Space Grotesk', Inter, sans-serif",
                          fontWeight: 500,
                          fontSize: 19,
                          letterSpacing: '-0.015em',
                        }}
                      >
                        {active.name}
                      </h2>
                      <p
                        style={{
                          fontFamily: "'Space Grotesk', Inter, sans-serif",
                          fontSize: 22,
                          fontWeight: 600,
                          letterSpacing: '-0.025em',
                        }}
                      >
                        {money(active.price)}
                      </p>
                    </div>
                    <p style={{ marginTop: 8, fontSize: 12.5, lineHeight: 1.5, color: '#B6C2D4' }}>
                      {active.items.join(' · ')}
                    </p>
                  </Panel>
                </>
              )}

              {quoteOnly && (
                <Panel>
                  <p style={{ fontSize: 12.5, lineHeight: 1.55, color: '#B6C2D4' }}>
                    This service is quoted, so there is no running total. Send the brief and we come back
                    with a written price.
                  </p>
                </Panel>
              )}

              <GroupLabel id="ex-label" $color="#FFB375" style={{ marginTop: 'var(--block-space)' }}>
                EXTRAS
              </GroupLabel>
              <Chips role="group" aria-labelledby="ex-label">
                {service.extras.map((extra) => {
                  const on = extraIds.includes(extra.id);
                  return (
                    <Chip key={extra.id} type="button" aria-pressed={on} $on={on} onClick={() => toggleExtra(extra.id)}>
                      <span data-sign aria-hidden="true">
                        {on ? '✓' : '+'}
                      </span>
                      <span>{extra.name}</span>
                      <span data-price>+{money(extra.price)}</span>
                    </Chip>
                  );
                })}
              </Chips>

              <Hint style={{ marginTop: 18 }}>
                Quoted services skip the total and reach us as an enquiry.{' '}
                <Link href="/#contact">Describe a custom scope</Link>.
              </Hint>
            </Gutter>
          </StepPanel>
        )}

        {step === 2 && (
          <StepPanel key="step-2" $dir={dir}>
            <Gutter style={{ display: 'flex', flexDirection: 'column', gap: 'var(--block-space)' }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <Field>
                <FieldLabel htmlFor="ord-name">NAME *</FieldLabel>
                <Input
                  id="ord-name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
                {errors.name && <FieldError>{errors.name}</FieldError>}
              </Field>
              <Field>
                <FieldLabel htmlFor="ord-email">EMAIL *</FieldLabel>
                <Input
                  id="ord-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@company"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                {errors.email && <FieldError>{errors.email}</FieldError>}
              </Field>
            </div>

            <div>
              <GroupLabel id="when-label" style={{ marginBottom: 9 }}>
                WHEN DO YOU NEED IT?
              </GroupLabel>
              <Chips role="radiogroup" aria-labelledby="when-label" style={{ marginTop: 0 }}>
                {site.timelines.map((option) => (
                  <Chip
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={timeline === option.id}
                    $on={timeline === option.id}
                    $accent="#22D3EE"
                    onClick={() => setTimeline(option.id)}
                  >
                    <span>{option.label}</span>
                  </Chip>
                ))}
              </Chips>
            </div>

            <Field>
              <FieldLabel htmlFor="ord-brief">PROJECT BRIEF *</FieldLabel>
              <Textarea
                id="ord-brief"
                rows={4}
                required
                placeholder="What are you building, who is it for, and what does success look like?"
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
              />
              {errors.brief && <FieldError>{errors.brief}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="ord-files">REFERENCE FILES</FieldLabel>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '13px 14px',
                  border: '1px dashed rgba(244,247,251,0.24)',
                  borderRadius: 16,
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <path
                    d="M12 17V7m0 0L8 11m4-4l4 4M4 19h16"
                    stroke="#7FE9FF"
                    strokeWidth={1.6}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div style={{ minWidth: 0 }}>
                  <input id="ord-files" type="file" multiple disabled aria-describedby="files-hint" style={{ fontSize: 12, color: '#B6C2D4' }} />
                  <Hint id="files-hint" style={{ marginTop: 6 }}>
                    Disabled until file storage is configured — see the integration notes on step 3.
                  </Hint>
                </div>
              </div>
            </Field>

            <Consent>
              <input
                id="ord-ok"
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <label htmlFor="ord-ok">
                CDN may contact me about this order. Pricing is an estimate until confirmed in writing.
              </label>
            </Consent>
            {errors.consent && <FieldError>{errors.consent}</FieldError>}
            </Gutter>
          </StepPanel>
        )}

        {step === 3 && (
          <StepPanel key="step-3" $dir={dir}>
            <Gutter>
            {eligiblePlans.length > 0 && (
              <>
                <GroupLabel>HOW YOU WOULD LIKE TO PAY</GroupLabel>
                <Chips role="group" aria-label="Payment plan">
                  {eligiblePlans.map((plan) => (
                    <Pill
                      key={plan.id}
                      type="button"
                      $on={activePlanId === plan.id}
                      aria-pressed={activePlanId === plan.id}
                      onClick={() => setPlanChoice(plan.id)}
                    >
                      {plan.name}
                    </Pill>
                  ))}
                </Chips>
                {activePlan && <Hint style={{ marginTop: 8 }}>{activePlan.blurb}</Hint>}
                <PlanRows>
                  {schedule.map((row) => (
                    <li key={row.id}>
                      <span data-l>
                        {row.label}
                        <span data-d>{row.due}</span>
                      </span>
                      <span data-a>{money(row.amount)}</span>
                    </li>
                  ))}
                </PlanRows>
                {cardsLive !== null && (
                  <Hint style={{ marginTop: 10 }}>
                    {cardsLive
                      ? 'Nothing is charged now. Once the scope and price are confirmed, each instalment gets its own secure Stripe link — your card details are entered on Stripe, never on this site.'
                      : 'No card details are taken on this site. Each instalment is invoiced to you, and nothing is due until the scope and price are confirmed in writing.'}
                  </Hint>
                )}
              </>
            )}

            <Receipt>
              <ReceiptHead>
                <div>
                  <p style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: '0.14em', color: '#7FE9FF' }}>
                    ORDER REFERENCE
                  </p>
                  <p
                    style={{
                      marginTop: 6,
                      fontFamily: "'Space Grotesk', Inter, sans-serif",
                      fontSize: 19,
                      fontWeight: 500,
                      letterSpacing: '0.01em',
                    }}
                  >
                    Assigned on submit
                  </p>
                </div>
                <span
                  style={{
                    padding: '5px 10px',
                    borderRadius: 999,
                    background: 'rgba(244,247,251,0.07)',
                    fontSize: 9.5,
                    fontWeight: 600,
                    letterSpacing: '0.12em',
                    color: '#8595AD',
                  }}
                >
                  DRAFT
                </span>
              </ReceiptHead>

              <ReceiptRows>
                {[
                  { k: 'Service', v: service.name },
                  { k: 'Package', v: quoteOnly ? 'Quoted' : active?.name ?? '—' },
                  { k: 'Extras', v: chosenExtras.length ? chosenExtras.join(', ') : 'None' },
                  { k: 'Timeline', v: site.timelines.find((t) => t.id === timeline)?.label ?? '—' },
                  {
                    k: 'Payment',
                    v: activePlan ? activePlan.name : 'Against the quote',
                  },
                  { k: 'Contact', v: email || 'Not given yet' },
                ].map((row) => (
                  <div key={row.k} data-row>
                    <dt>{row.k}</dt>
                    <dd>{row.v}</dd>
                  </div>
                ))}
                <div data-total>
                  <dt>ESTIMATED TOTAL</dt>
                  <dd>{total === null ? 'Quote' : money(total)}</dd>
                </div>
              </ReceiptRows>
            </Receipt>

            <IntegrationNote>
              <p>WHAT HAPPENS WHEN YOU SUBMIT</p>
              <ul>
                <li>The order is validated and priced on the server, not from this page</li>
                <li>It is saved with a unique reference and a status</li>
                <li>The studio is alerted on its configured channel</li>
                <li>Re-submitting cannot create a second order</li>
                <li>Your payment plan is recorded with it, priced by the server</li>
                <li>File uploads from this page are not live yet</li>
              </ul>
              <p data-foot>
                If any of that fails, you will see the error here and nothing is recorded — no screen
                claims an order was received unless it was.
              </p>
            </IntegrationNote>

            <Hint style={{ marginTop: 14 }}>
              Submitting charges nothing. We confirm scope and price in writing before work starts.
            </Hint>
            </Gutter>
          </StepPanel>
        )}
      </Body>

      <Bar>
        <BarRow>
          <p data-breakdown>
            {quoteOnly
              ? 'QUOTED SERVICE'
              : `${active?.name.toUpperCase() ?? ''}${
                  chosenExtras.length
                    ? ` + ${chosenExtras.length} ${chosenExtras.length === 1 ? 'EXTRA' : 'EXTRAS'}`
                    : ''
                }`}
          </p>
          <p data-total key={total === null ? 'quote' : String(total)}>
            {total === null ? 'Quote' : money(total)}
          </p>
        </BarRow>

        <BarActions>
          {step > 1 && (
            <BackButton type="button" onClick={() => goToStep(step - 1)} aria-label="Back a step">
              <ArrowLeft color="#F4F7FB" />
            </BackButton>
          )}
          {step < 3 ? (
            <NextButton type="button" onClick={() => goToStep(step + 1)}>
              {step === 1 ? 'Continue to brief' : 'Review order'}
            </NextButton>
          ) : (
            <NextButton type="button" $submit onClick={submit} disabled={sending}>
              {sending ? 'Submitting…' : 'Submit order'}
              {!sending && <ArrowRight color="#1A0A02" />}
            </NextButton>
          )}
        </BarActions>

        {problem && (
          <Problem role="status" aria-live="polite">
            {problem}
          </Problem>
        )}
      </Bar>
    </Wrap>
  );
}
