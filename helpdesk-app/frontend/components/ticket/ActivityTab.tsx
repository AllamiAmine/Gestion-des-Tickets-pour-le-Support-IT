'use client';

import { TicketDetails, User, TicketActivity } from '@/lib/types';
import { formatRelativeTime, formatLongDate, getUserAvatarColor } from '@/lib/format';
import { getStatusDisplayName } from '@/lib/status';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityChip from '@/components/shared/PriorityChip';
import styles from './activityTab.module.css';

interface ActivityTabProps {
  ticket: TicketDetails;
  currentUser: User;
}

export default function ActivityTab({
  ticket,
  currentUser
}: ActivityTabProps) {
  // Merge activities and comments into a unified timeline
  const timelineItems = [
    ...(ticket.activities ?? []).map(activity => ({
      ...activity,
      timestamp: activity.timestamp
    })),
    ...(ticket.comments ?? []).map(comment => ({
      ...comment,
      type: 'comment' as const,
      timestamp: comment.createdAt
    }))
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'CREATED':
        return '🎫';
      case 'STATUS_CHANGE':
        return '🔄';
      case 'ASSIGNMENT':
        return '👤';
      case 'PRIORITY_CHANGE':
        return '⚡';
      case 'CATEGORY_CHANGE':
        return '📂';
      default:
        return '📝';
    }
  };

  const renderActivityItem = (activity: TicketActivity) => (
    <div key={`activity-${activity.id}`} className={styles.timelineItem}>
      <div className={styles.timelineIcon}>
        <span className={styles.activityIcon}>
          {getActivityIcon(activity.type)}
        </span>
      </div>
      
      <div className={styles.timelineContent}>
        <div className={styles.activityHeader}>
          <div className={styles.actorInfo}>
            <div 
              className={styles.actorAvatar}
              style={{ backgroundColor: getUserAvatarColor(activity.actor.firstName, activity.actor.lastName) }}
            >
              {activity.actor.firstName[0]}{activity.actor.lastName[0]}
            </div>
            <span className={styles.actorName}>
              {activity.actor.firstName} {activity.actor.lastName}
            </span>
          </div>
          <span className={styles.timestamp}>
            {formatRelativeTime(activity.timestamp)}
          </span>
        </div>
        
        <div className={styles.activityDescription}>
          {activity.description}
        </div>
        
        {(activity.oldValue || activity.newValue) && (
          <div className={styles.changeDetails}>
            {activity.oldValue && (
              <div className={styles.changeItem}>
                <span className={styles.changeLabel}>From:</span>
                <span className={styles.changeValue}>
                  {activity.type === 'STATUS_CHANGE' ? (
                    <StatusBadge status={activity.oldValue as any} size="sm" />
                  ) : activity.type === 'PRIORITY_CHANGE' ? (
                    <PriorityChip priority={activity.oldValue as any} size="sm" />
                  ) : (
                    activity.oldValue
                  )}
                </span>
              </div>
            )}
            {activity.newValue && (
              <div className={styles.changeItem}>
                <span className={styles.changeLabel}>To:</span>
                <span className={styles.changeValue}>
                  {activity.type === 'STATUS_CHANGE' ? (
                    <StatusBadge status={activity.newValue as any} size="sm" />
                  ) : activity.type === 'PRIORITY_CHANGE' ? (
                    <PriorityChip priority={activity.newValue as any} size="sm" />
                  ) : (
                    activity.newValue
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const renderCommentItem = (comment: any) => (
    <div key={`comment-${comment.id}`} className={styles.timelineItem}>
      <div className={styles.timelineIcon}>
        <span className={styles.commentIcon}>
          💬
        </span>
      </div>
      
      <div className={styles.timelineContent}>
        <div className={styles.commentHeader}>
          <div className={styles.actorInfo}>
            <div 
              className={styles.actorAvatar}
              style={{ backgroundColor: getUserAvatarColor(comment.user.firstName, comment.user.lastName) }}
            >
              {comment.user.firstName[0]}{comment.user.lastName[0]}
            </div>
            <span className={styles.actorName}>
              {comment.user.firstName} {comment.user.lastName}
            </span>
            {comment.isInternal && (
              <span className={styles.internalBadge}>Internal</span>
            )}
          </div>
          <span className={styles.timestamp}>
            {formatRelativeTime(comment.createdAt)}
          </span>
        </div>
        
        <div className={styles.commentContent}>
          {comment.content}
        </div>
      </div>
    </div>
  );

  if (timelineItems.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>📈</div>
        <h3 className={styles.emptyTitle}>No Activity Yet</h3>
        <p className={styles.emptyMessage}>
          Activity will appear here as the ticket progresses through its lifecycle.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.timeline}>
        {timelineItems.map((item) => 
          item.type !== 'comment' 
            ? renderActivityItem(item as TicketActivity)
            : renderCommentItem(item)
        )}
      </div>
    </div>
  );
}
