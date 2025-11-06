'use client';

import { TicketStatus } from '@/lib/types';
import { formatStatus } from '@/lib/format';
import styles from './statusBadge.module.css';

interface StatusBadgeProps {
  status: TicketStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function StatusBadge({ status, size = 'md', className = '' }: StatusBadgeProps) {
  const getStatusClass = (status: TicketStatus): string => {
    switch (status) {
      case TicketStatus.OPEN:
        return styles.open;
      case TicketStatus.IN_PROGRESS:
        return styles.inProgress;
      case TicketStatus.ON_HOLD:
        return styles.onHold;
      case TicketStatus.RESOLVED:
        return styles.resolved;
      case TicketStatus.CLOSED:
        return styles.closed;
      default:
        return styles.open;
    }
  };

  const getSizeClass = (size: string): string => {
    switch (size) {
      case 'sm':
        return styles.small;
      case 'lg':
        return styles.large;
      default:
        return styles.medium;
    }
  };

  return (
    <span 
      className={`${styles.badge} ${getStatusClass(status)} ${getSizeClass(size)} ${className}`}
      title={formatStatus(status)}
    >
      {formatStatus(status)}
    </span>
  );
}
