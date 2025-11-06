'use client';

import { TicketDetails, User } from '@/lib/types';
import { formatLongDate, formatRelativeTime } from '@/lib/format';
import SLAClock from '@/components/shared/SLAClock';
import styles from './slaTab.module.css';

interface SlaTabProps {
  ticket: TicketDetails;
  currentUser: User;
}

export default function SlaTab({
  ticket,
  currentUser
}: SlaTabProps) {
  const { sla } = ticket;
  if (!sla) {
    return null;
  }
  // Calculate elapsed time
  const startTime = new Date(ticket.createdAt);
  const endTime = ticket.resolvedAt ? new Date(ticket.resolvedAt) : new Date();
  const elapsedMinutes = Math.floor((endTime.getTime() - startTime.getTime()) / (1000 * 60));
  // Calculate remaining time
  const remainingMinutes = sla.targetResolutionTime - elapsedMinutes;
  
  // Format time display
  const formatTime = (minutes: number): string => {
    const hours = Math.floor(Math.abs(minutes) / 60);
    const mins = Math.abs(minutes) % 60;
    const sign = minutes < 0 ? '-' : '';
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      const remainingHours = hours % 24;
      return `${sign}${days}d ${remainingHours}h ${mins}m`;
    }
    
    if (hours > 0) {
      return `${sign}${hours}h ${mins}m`;
    }
    return `${sign}${mins}m`;
  };

  const getSLAStatusColor = () => {
    switch (sla.status) {
      case 'SAFE':
        return '#10b981';
      case 'WARNING':
        return '#f59e0b';
      case 'BREACHED':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getSLAStatusText = () => {
    switch (sla.status) {
      case 'SAFE':
        return 'On Track';
      case 'WARNING':
        return 'At Risk';
      case 'BREACHED':
        return 'Breached';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className={styles.container}>
      {/* SLA Overview */}
      <div className={styles.overview}>
        <div className={styles.clockSection}>
          <SLAClock
            sla={sla}
            createdAt={ticket.createdAt}
            resolvedAt={ticket.resolvedAt}
            size="large"
            showDetails={true}
          />
        </div>
        
        <div className={styles.statusSection}>
          <div className={styles.statusCard}>
            <div 
              className={styles.statusIndicator}
              style={{ backgroundColor: getSLAStatusColor() }}
            />
            <div className={styles.statusInfo}>
              <div className={styles.statusLabel}>Current Status</div>
              <div className={styles.statusValue}>{getSLAStatusText()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* SLA Metrics */}
      <div className={styles.metrics}>
        <h3 className={styles.sectionTitle}>SLA Metrics</h3>
        
        <div className={styles.metricsGrid}>
          <div className={styles.metricCard}>
            <div className={styles.metricIcon}>🎯</div>
            <div className={styles.metricContent}>
              <div className={styles.metricLabel}>Target Resolution</div>
              <div className={styles.metricValue}>
                {formatTime(sla.targetResolutionTime)}
              </div>
            </div>
          </div>

          <div className={styles.metricCard}>
            <div className={styles.metricIcon}>⏱️</div>
            <div className={styles.metricContent}>
              <div className={styles.metricLabel}>Time Elapsed</div>
              <div className={styles.metricValue}>
                {formatTime(elapsedMinutes)}
              </div>
            </div>
          </div>

          <div className={styles.metricCard}>
            <div className={styles.metricIcon}>⏰</div>
            <div className={styles.metricContent}>
              <div className={styles.metricLabel}>Time Remaining</div>
              <div className={`${styles.metricValue} ${remainingMinutes < 0 ? styles.overdue : ''}`}>
                {remainingMinutes < 0 ? 'Overdue by ' : ''}
                {formatTime(remainingMinutes)}
              </div>
            </div>
          </div>

          {sla.targetResponseTime && (
            <div className={styles.metricCard}>
              <div className={styles.metricIcon}>📞</div>
              <div className={styles.metricContent}>
                <div className={styles.metricLabel}>Target Response</div>
                <div className={styles.metricValue}>
                  {formatTime(sla.targetResponseTime)}
                </div>
              </div>
            </div>
          )}

          {sla.responseTime && (
            <div className={styles.metricCard}>
              <div className={styles.metricIcon}>✅</div>
              <div className={styles.metricContent}>
                <div className={styles.metricLabel}>Actual Response</div>
                <div className={styles.metricValue}>
                  {formatTime(sla.responseTime)}
                </div>
              </div>
            </div>
          )}

          {sla.resolutionTime && (
            <div className={styles.metricCard}>
              <div className={styles.metricIcon}>🎉</div>
              <div className={styles.metricContent}>
                <div className={styles.metricLabel}>Resolution Time</div>
                <div className={styles.metricValue}>
                  {formatTime(sla.resolutionTime)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className={styles.timeline}>
        <h3 className={styles.sectionTitle}>SLA Timeline</h3>
        
        <div className={styles.timelineList}>
          <div className={styles.timelineItem}>
            <div className={styles.timelineIcon}>🎫</div>
            <div className={styles.timelineContent}>
              <div className={styles.timelineTitle}>Ticket Created</div>
              <div className={styles.timelineTime}>
                {formatLongDate(ticket.createdAt)}
              </div>
              <div className={styles.timelineNote}>
                SLA timer started
              </div>
            </div>
          </div>

          {sla.responseTime && (
            <div className={styles.timelineItem}>
              <div className={styles.timelineIcon}>📞</div>
              <div className={styles.timelineContent}>
                <div className={styles.timelineTitle}>First Response</div>
                <div className={styles.timelineTime}>
                  {formatRelativeTime(ticket.createdAt)}
                </div>
                <div className={styles.timelineNote}>
                  Response SLA {sla.responseTime <= sla.targetResponseTime ? 'met' : 'breached'}
                </div>
              </div>
            </div>
          )}

          {sla.breachedAt && (
            <div className={styles.timelineItem}>
              <div className={styles.timelineIcon}>⚠️</div>
              <div className={styles.timelineContent}>
                <div className={styles.timelineTitle}>SLA Breached</div>
                <div className={styles.timelineTime}>
                  {formatLongDate(sla.breachedAt)}
                </div>
                <div className={styles.timelineNote}>
                  Resolution SLA exceeded
                </div>
              </div>
            </div>
          )}

          {ticket.resolvedAt && (
            <div className={styles.timelineItem}>
              <div className={styles.timelineIcon}>✅</div>
              <div className={styles.timelineContent}>
                <div className={styles.timelineTitle}>Ticket Resolved</div>
                <div className={styles.timelineTime}>
                  {formatLongDate(ticket.resolvedAt)}
                </div>
                <div className={styles.timelineNote}>
                  Resolution SLA {sla.resolutionTime && sla.resolutionTime <= sla.targetResolutionTime ? 'met' : 'breached'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
