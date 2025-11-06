'use client';

import { TicketDetails, User, TicketAuditEntry } from '@/lib/types';
import { formatLongDate, formatRelativeTime, getUserAvatarColor } from '@/lib/format';
import styles from './auditTab.module.css';

interface AuditTabProps {
  ticket: TicketDetails;
  currentUser: User;
}

export default function AuditTab({
  ticket,
  currentUser
}: AuditTabProps) {
  const auditEntries = (ticket.auditTrail ?? []).sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const getActionIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
      case 'created':
        return '🎫';
      case 'update':
      case 'updated':
        return '✏️';
      case 'delete':
      case 'deleted':
        return '🗑️';
      case 'assign':
      case 'assigned':
        return '👤';
      case 'status_change':
        return '🔄';
      case 'priority_change':
        return '⚡';
      case 'comment':
        return '💬';
      case 'attachment':
        return '📎';
      case 'login':
        return '🔐';
      case 'view':
        return '👁️';
      default:
        return '📝';
    }
  };

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
      case 'created':
        return '#10b981';
      case 'update':
      case 'updated':
        return '#3b82f6';
      case 'delete':
      case 'deleted':
        return '#ef4444';
      case 'assign':
      case 'assigned':
        return '#8b5cf6';
      case 'status_change':
        return '#f59e0b';
      case 'priority_change':
        return '#f97316';
      default:
        return '#6b7280';
    }
  };

  if (auditEntries.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>🔍</div>
        <h3 className={styles.emptyTitle}>No Audit Trail</h3>
        <p className={styles.emptyMessage}>
          Audit entries will appear here as actions are performed on this ticket.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Audit Trail</h3>
        <div className={styles.summary}>
          <span className={styles.summaryText}>
            {auditEntries.length} audit {auditEntries.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>
      </div>

      <div className={styles.auditList}>
        {auditEntries.map((entry) => (
          <div key={entry.id} className={styles.auditItem}>
            <div className={styles.auditHeader}>
              <div className={styles.actionInfo}>
                <div 
                  className={styles.actionIcon}
                  style={{ backgroundColor: getActionColor(entry.action) }}
                >
                  {getActionIcon(entry.action)}
                </div>
                <div className={styles.actionDetails}>
                  <div className={styles.actionTitle}>
                    {entry.action.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                  </div>
                  <div className={styles.actionTime}>
                    {formatLongDate(entry.timestamp)} • {formatRelativeTime(entry.timestamp)}
                  </div>
                </div>
              </div>
              
              <div className={styles.actorInfo}>
                <div 
                  className={styles.actorAvatar}
                  style={{ backgroundColor: getUserAvatarColor(entry.actor.firstName, entry.actor.lastName) }}
                >
                  {entry.actor.firstName[0]}{entry.actor.lastName[0]}
                </div>
                <div className={styles.actorDetails}>
                  <div className={styles.actorName}>
                    {entry.actor.firstName} {entry.actor.lastName}
                  </div>
                  <div className={styles.actorRole}>
                    {entry.actor.role.toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                  </div>
                </div>
              </div>
            </div>

            {(entry.fieldName || entry.oldValue || entry.newValue) && (
              <div className={styles.changeDetails}>
                {entry.fieldName && (
                  <div className={styles.fieldName}>
                    <span className={styles.fieldLabel}>Field:</span>
                    <span className={styles.fieldValue}>
                      {entry.fieldName.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </div>
                )}
                
                {entry.oldValue && (
                  <div className={styles.changeItem}>
                    <span className={styles.changeLabel}>Previous Value:</span>
                    <span className={styles.changeValue}>
                      {entry.oldValue}
                    </span>
                  </div>
                )}
                
                {entry.newValue && (
                  <div className={styles.changeItem}>
                    <span className={styles.changeLabel}>New Value:</span>
                    <span className={styles.changeValue}>
                      {entry.newValue}
                    </span>
                  </div>
                )}
              </div>
            )}

            {(entry.ipAddress || entry.userAgent) && (
              <div className={styles.technicalDetails}>
                <div className={styles.technicalTitle}>Technical Details</div>
                {entry.ipAddress && (
                  <div className={styles.technicalItem}>
                    <span className={styles.technicalLabel}>IP Address:</span>
                    <span className={styles.technicalValue}>{entry.ipAddress}</span>
                  </div>
                )}
                {entry.userAgent && (
                  <div className={styles.technicalItem}>
                    <span className={styles.technicalLabel}>User Agent:</span>
                    <span className={styles.technicalValue} title={entry.userAgent}>
                      {entry.userAgent.length > 60 
                        ? `${entry.userAgent.substring(0, 60)}...` 
                        : entry.userAgent
                      }
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
