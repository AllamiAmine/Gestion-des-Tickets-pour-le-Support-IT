'use client';

import { TicketDetails, User } from '@/lib/types';
import { permissions } from '@/lib/permissions';
import { formatLongDate, formatRelativeTime, getUserAvatarColor } from '@/lib/format';
import AssigneeSelect from '@/components/shared/AssigneeSelect';
import SLAClock from '@/components/shared/SLAClock';
import styles from './metaPanel.module.css';

interface MetaPanelProps {
  ticket: TicketDetails;
  currentUser: User;
  onAssigneeChange: (assignee: User | null) => void;
  loading?: boolean;
  className?: string;
}

export default function MetaPanel({
  ticket,
  currentUser,
  onAssigneeChange,
  loading = false,
  className = ''
}: MetaPanelProps) {
  const canReassign = permissions.canReassignTicket(currentUser, ticket);

  return (
    <div className={`${styles.panel} ${className}`}>
      {/* Requester Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Requester</h3>
        <div className={styles.userCard}>
          <div 
            className={styles.avatar}
            style={{ backgroundColor: getUserAvatarColor(ticket.createdBy.firstName, ticket.createdBy.lastName) }}
          >
            {ticket.createdBy.firstName[0]}{ticket.createdBy.lastName[0]}
          </div>
          <div className={styles.userInfo}>
            <div className={styles.userName}>
              {ticket.createdBy.firstName} {ticket.createdBy.lastName}
            </div>
            <div className={styles.userEmail}>
              {ticket.createdBy.email}
            </div>
          </div>
        </div>
      </div>

      {/* Assignee Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Assignee</h3>
        {canReassign ? (
          <AssigneeSelect
            value={ticket.assignedTo}
            onChange={onAssigneeChange}
            disabled={loading}
            placeholder="Unassigned"
            className={styles.assigneeSelect}
          />
        ) : (
          <div className={styles.userCard}>
            {ticket.assignedTo ? (
              <>
                <div 
                  className={styles.avatar}
                  style={{ backgroundColor: getUserAvatarColor(ticket.assignedTo.firstName, ticket.assignedTo.lastName) }}
                >
                  {ticket.assignedTo.firstName[0]}{ticket.assignedTo.lastName[0]}
                </div>
                <div className={styles.userInfo}>
                  <div className={styles.userName}>
                    {ticket.assignedTo.firstName} {ticket.assignedTo.lastName}
                  </div>
                  <div className={styles.userEmail}>
                    {ticket.assignedTo.email}
                  </div>
                </div>
              </>
            ) : (
              <div className={styles.unassigned}>
                <div className={styles.unassignedIcon}>👤</div>
                <div className={styles.unassignedText}>Unassigned</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SLA Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>SLA Status</h3>
        <SLAClock
          sla={ticket.sla}
          createdAt={ticket.createdAt}
          resolvedAt={ticket.resolvedAt}
          size="medium"
          showDetails={true}
          className={styles.slaClock}
        />
      </div>

      {/* Dates Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Timeline</h3>
        <div className={styles.datesList}>
          <div className={styles.dateItem}>
            <div className={styles.dateLabel}>Created</div>
            <div className={styles.dateValue}>
              <div className={styles.dateMain}>
                {formatLongDate(ticket.createdAt)}
              </div>
              <div className={styles.dateRelative}>
                {formatRelativeTime(ticket.createdAt)}
              </div>
            </div>
          </div>

          <div className={styles.dateItem}>
            <div className={styles.dateLabel}>Last Updated</div>
            <div className={styles.dateValue}>
              <div className={styles.dateMain}>
                {formatLongDate(ticket.updatedAt)}
              </div>
              <div className={styles.dateRelative}>
                {formatRelativeTime(ticket.updatedAt)}
              </div>
            </div>
          </div>

          {ticket.resolvedAt && (
            <div className={styles.dateItem}>
              <div className={styles.dateLabel}>Resolved</div>
              <div className={styles.dateValue}>
                <div className={styles.dateMain}>
                  {formatLongDate(ticket.resolvedAt)}
                </div>
                <div className={styles.dateRelative}>
                  {formatRelativeTime(ticket.resolvedAt)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Category Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Category</h3>
        <div className={styles.categoryTag}>
          {ticket.category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
        </div>
      </div>

      {/* Tags Section */}
      {ticket.tags && ticket.tags.length > 0 && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Tags</h3>
          <div className={styles.tagsList}>
            {ticket.tags.map((tag, index) => (
              <span key={index} className={styles.tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
