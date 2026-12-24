export const RFQ_STATUS = {
  PENDING: 'pending',
  REVIEWED: 'reviewed',
  QUOTED: 'quoted',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
} as const;

export const REPAIR_STATUS = {
  RECEIVED: 'received',
  DIAGNOSING: 'diagnosing',
  AWAITING_APPROVAL: 'awaiting_approval',
  IN_PROGRESS: 'in_progress',
  READY: 'ready',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export const SUBMISSION_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const;