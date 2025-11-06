'use client';

import { TicketPriority } from '@/lib/types';
import { formatPriority } from '@/lib/format';
import styles from './priorityChip.module.css';

interface PriorityChipProps {
  priority: TicketPriority;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function PriorityChip({ priority, size = 'md', className = '' }: PriorityChipProps) {
  const getPriorityClass = (priority: TicketPriority): string => {
    switch (priority) {
      case TicketPriority.LOW:
        return styles.low;
      case TicketPriority.MEDIUM:
        return styles.medium;
      case TicketPriority.HIGH:
        return styles.high;
      case TicketPriority.CRITICAL:
        return styles.critical;
      default:
        return styles.medium;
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

  const getPriorityIcon = (priority: TicketPriority): string => {
    switch (priority) {
      case TicketPriority.LOW:
        return '↓';
      case TicketPriority.MEDIUM:
        return '→';
      case TicketPriority.HIGH:
        return '↑';
      case TicketPriority.CRITICAL:
        return '⚠';
      default:
        return '→';
    }
  };

  return (
    <span 
      className={`${styles.chip} ${getPriorityClass(priority)} ${getSizeClass(size)} ${className}`}
      title={formatPriority(priority)}
    >
      <span className={styles.icon}>{getPriorityIcon(priority)}</span>
      <span className={styles.label}>{formatPriority(priority)}</span>
    </span>
  );
}
