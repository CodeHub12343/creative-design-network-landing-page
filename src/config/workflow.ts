/**
 * The delivery checklist a job is tracked against in the admin portal.
 *
 * PLACEHOLDER stages: these are the steps the site's process section already
 * describes, turned into something tickable. They are internal — a customer
 * never sees this list — so change them freely to match how the team actually
 * works.
 */

export interface JobStage {
  id: string;
  label: string;
  /** What has to be true before this stage can be ticked. */
  meaning: string;
}

export const jobStages: JobStage[] = [
  { id: 'scoped', label: 'Scope agreed', meaning: 'Scope and price confirmed in writing.' },
  { id: 'deposit', label: 'First payment in', meaning: 'The opening instalment has cleared.' },
  { id: 'design', label: 'Design', meaning: 'Design presented to the client.' },
  { id: 'build', label: 'Build', meaning: 'Built and working on a staging URL.' },
  { id: 'review', label: 'Client review', meaning: 'Revision rounds done, sign-off received.' },
  { id: 'handover', label: 'Handover', meaning: 'Delivered, access transferred, invoice settled.' },
];

/** Hours after which an untouched new order is flagged as needing attention. */
export const attentionAfterHours = 48;
