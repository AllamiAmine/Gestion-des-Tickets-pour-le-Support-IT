// Status transition rules and utilities for tickets

import { TicketStatus } from './types';

// Define allowed status transitions
export const STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  [TicketStatus.OPEN]: [TicketStatus.IN_PROGRESS, TicketStatus.ON_HOLD, TicketStatus.CLOSED],
  [TicketStatus.IN_PROGRESS]: [TicketStatus.OPEN, TicketStatus.ON_HOLD, TicketStatus.RESOLVED, TicketStatus.CLOSED],
  [TicketStatus.ON_HOLD]: [TicketStatus.OPEN, TicketStatus.IN_PROGRESS, TicketStatus.CLOSED],
  [TicketStatus.RESOLVED]: [TicketStatus.CLOSED, TicketStatus.IN_PROGRESS],
  [TicketStatus.CLOSED]: [TicketStatus.IN_PROGRESS]
};

// Status colors for UI
export const STATUS_COLORS: Record<TicketStatus, string> = {
  [TicketStatus.OPEN]: '#3b82f6',
  [TicketStatus.IN_PROGRESS]: '#f59e0b',
  [TicketStatus.ON_HOLD]: '#6b7280',
  [TicketStatus.RESOLVED]: '#10b981',
  [TicketStatus.CLOSED]: '#374151'
};

// Status background colors for UI
export const STATUS_BG_COLORS: Record<TicketStatus, string> = {
  [TicketStatus.OPEN]: 'rgba(59, 130, 246, 0.1)',
  [TicketStatus.IN_PROGRESS]: 'rgba(245, 158, 11, 0.1)',
  [TicketStatus.ON_HOLD]: 'rgba(107, 114, 128, 0.1)',
  [TicketStatus.RESOLVED]: 'rgba(16, 185, 129, 0.1)',
  [TicketStatus.CLOSED]: 'rgba(55, 65, 81, 0.1)'
};

// Check if status transition is allowed
export function canTransitionTo(currentStatus: TicketStatus, targetStatus: TicketStatus): boolean {
  return STATUS_TRANSITIONS[currentStatus]?.includes(targetStatus) || false;
}

// Get all possible next statuses
export function getNextStatuses(currentStatus: TicketStatus): TicketStatus[] {
  return STATUS_TRANSITIONS[currentStatus] || [];
}

// Get status display name
export function getStatusDisplayName(status: TicketStatus): string {
  return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
}

// Get status icon
export function getStatusIcon(status: TicketStatus): string {
  switch (status) {
    case TicketStatus.OPEN:
      return '🆕';
    case TicketStatus.IN_PROGRESS:
      return '🔄';
    case TicketStatus.ON_HOLD:
      return '⏸️';
    case TicketStatus.RESOLVED:
      return '✅';
    case TicketStatus.CLOSED:
      return '🔒';
    default:
      return '❓';
  }
}

// Check if status is final (no further transitions typically expected)
export function isFinalStatus(status: TicketStatus): boolean {
  return status === TicketStatus.CLOSED;
}

// Check if status is active (ticket is being worked on)
export function isActiveStatus(status: TicketStatus): boolean {
  return [TicketStatus.OPEN, TicketStatus.IN_PROGRESS].includes(status);
}

// Get status priority for sorting (lower number = higher priority)
export function getStatusPriority(status: TicketStatus): number {
  switch (status) {
    case TicketStatus.OPEN:
      return 1;
    case TicketStatus.IN_PROGRESS:
      return 2;
    case TicketStatus.ON_HOLD:
      return 3;
    case TicketStatus.RESOLVED:
      return 4;
    case TicketStatus.CLOSED:
      return 5;
    default:
      return 999;
  }
}
