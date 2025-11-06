'use client';

import { useState, useEffect } from 'react';
import { TicketSLA } from '@/lib/types';
import { formatRelativeTime } from '@/lib/format';
import styles from './slaClock.module.css';

interface SLAClockProps {
  sla: TicketSLA;
  createdAt: string;
  resolvedAt?: string;
  size?: 'small' | 'medium' | 'large';
  showDetails?: boolean;
  className?: string;
}

export default function SLAClock({
  sla,
  createdAt,
  resolvedAt,
  size = 'medium',
  showDetails = false,
  className = ''
}: SLAClockProps) {
  if (!sla) {
    return null;
  }
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Calculate elapsed time
  const startTime = new Date(createdAt);
  const endTime = resolvedAt ? new Date(resolvedAt) : currentTime;
  const elapsedMinutes = Math.floor((endTime.getTime() - startTime.getTime()) / (1000 * 60));

  // Calculate remaining time
  const targetMinutes = sla?.targetResolutionTime ?? 0;
  const remainingMinutes = targetMinutes - elapsedMinutes;

  // Determine status
  let status: 'safe' | 'warning' | 'breached';
  if (sla.breachedAt || remainingMinutes < 0) {
    status = 'breached';
  } else if (remainingMinutes < targetMinutes * 0.2) { // Warning when 20% time left
    status = 'warning';
  } else {
    status = 'safe';
  }

  // Format time display
  const formatTime = (minutes: number): string => {
    if (minutes < 0) return `${Math.abs(minutes)}m overdue`;
    
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  // Calculate progress percentage
  const progressPercentage = Math.min(100, Math.max(0, (elapsedMinutes / targetMinutes) * 100));

  const getStatusIcon = () => {
    switch (status) {
      case 'safe':
        return '🟢';
      case 'warning':
        return '🟡';
      case 'breached':
        return '🔴';
      default:
        return '⚪';
    }
  };

  const getStatusText = () => {
    if (resolvedAt) {
      return status === 'breached' ? 'SLA Breached' : 'Resolved on time';
    }
    
    switch (status) {
      case 'safe':
        return `${formatTime(remainingMinutes)} remaining`;
      case 'warning':
        return `${formatTime(remainingMinutes)} remaining`;
      case 'breached':
        return formatTime(remainingMinutes);
      default:
        return 'Unknown';
    }
  };

  return (
    <div className={`${styles.container} ${styles[size]} ${styles[status]} ${className}`}>
      <div className={styles.header}>
        <span className={styles.icon} role="img" aria-label={`SLA status: ${status}`}>
          {getStatusIcon()}
        </span>
        <span className={styles.label}>SLA</span>
      </div>
      
      <div className={styles.time}>
        {getStatusText()}
      </div>

      {showDetails && (
        <>
          <div className={styles.progressBar}>
            <div 
              className={styles.progress}
              style={{ width: `${progressPercentage}%` }}
              role="progressbar"
              aria-valuenow={progressPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`SLA progress: ${progressPercentage.toFixed(1)}%`}
            />
          </div>
          
          <div className={styles.details}>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Target:</span>
              <span className={styles.detailValue}>{formatTime(targetMinutes)}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Elapsed:</span>
              <span className={styles.detailValue}>{formatTime(elapsedMinutes)}</span>
            </div>
            {sla.responseTime && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Response:</span>
                <span className={styles.detailValue}>{formatTime(sla.responseTime)}</span>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
