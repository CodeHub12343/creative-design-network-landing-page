import { notifyOwner } from './notify';

/**
 * Project enquiries — the quote path, for scopes without a fixed package.
 * Enquiries are not stored: they are a message to the studio, so delivery is
 * the whole job and a failure to deliver is reported as a failure.
 */

export interface EnquiryInput {
  name: string;
  email: string;
  interest: string;
  budget: string;
  timeline: string;
  description: string;
}

export type EnquiryErrors = Partial<Record<keyof EnquiryInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEnquiry(input: Partial<EnquiryInput>): EnquiryErrors {
  const errors: EnquiryErrors = {};

  if (!input.name || input.name.trim().length < 2) errors.name = 'Tell us who you are.';
  if (!input.email || !EMAIL.test(input.email.trim())) errors.email = 'Enter an email we can reply to.';
  if (!input.description || input.description.trim().length < 20) {
    errors.description = 'A couple of sentences at least, so we can scope it.';
  }

  return errors;
}

export interface EnquiryResult {
  ok: boolean;
  missing?: string[];
  message: string;
}

export async function submitEnquiry(input: EnquiryInput): Promise<EnquiryResult> {
  const summary = [
    'New project enquiry',
    `Interest: ${input.interest}`,
    `Budget: ${input.budget}`,
    `Timeline: ${input.timeline}`,
    `From: ${input.name} <${input.email}>`,
    '',
    input.description,
  ].join('\n');

  const notice = await notifyOwner(`New enquiry from ${input.name}`, summary, {
    kind: 'enquiry',
    ...input,
    submittedAt: new Date().toISOString(),
  });

  if (!notice.configured) {
    return {
      ok: false,
      missing: ['a notification channel: ORDER_NOTIFY_WEBHOOK or RESEND_API_KEY'],
      message:
        'Your enquiry was validated but not sent: this deployment has no enquiry destination configured yet.',
    };
  }

  if (notice.delivered.length === 0) {
    return {
      ok: false,
      missing: notice.failed.map((failure) => `${failure.channel}: ${failure.reason}`),
      message: 'We could not deliver the enquiry. Please try again, or email us directly.',
    };
  }

  return { ok: true, message: 'Enquiry received. We will reply to the address you gave.' };
}
