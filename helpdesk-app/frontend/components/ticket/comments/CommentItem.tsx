'use client';

import { Comment, User } from '@/lib/types';
import { formatRelativeTime, formatLongDate, getUserAvatarColor } from '@/lib/format';
import styles from './commentItem.module.css';

interface CommentItemProps {
  comment: Comment;
  currentUser: User;
  showInternalBadge?: boolean;
  className?: string;
}

export default function CommentItem({
  comment,
  currentUser,
  showInternalBadge = false,
  className = ''
}: CommentItemProps) {
  const isOwnComment = comment.user.id === currentUser.id;

  return (
    <div className={`${styles.container} ${isOwnComment ? styles.ownComment : ''} ${className}`}>
      <div className={styles.avatar}>
        <div 
          className={styles.avatarImage}
          style={{ backgroundColor: getUserAvatarColor(comment.user.firstName, comment.user.lastName) }}
        >
          {comment.user.firstName[0]}{comment.user.lastName[0]}
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.userInfo}>
            <span className={styles.userName}>
              {comment.user.firstName} {comment.user.lastName}
            </span>
            {isOwnComment && (
              <span className={styles.youBadge}>You</span>
            )}
            {comment.isInternal && showInternalBadge && (
              <span className={styles.internalBadge}>Internal</span>
            )}
          </div>
          
          <div className={styles.timeInfo}>
            <span 
              className={styles.timestamp}
              title={formatLongDate(comment.createdAt)}
            >
              {formatRelativeTime(comment.createdAt)}
            </span>
            {comment.updatedAt !== comment.createdAt && (
              <span 
                className={styles.editedIndicator}
                title={`Edited ${formatLongDate(comment.updatedAt)}`}
              >
                (edited)
              </span>
            )}
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.text}>
            {comment.content.split('\n').map((line, index) => (
              <span key={index}>
                {line}
                {index < comment.content.split('\n').length - 1 && <br />}
              </span>
            ))}
          </div>
        </div>

        {/* TODO: Add comment actions (edit, delete) for own comments */}
        {isOwnComment && (
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.actionButton}
              onClick={() => {/* TODO: Implement edit */}}
              aria-label="Edit comment"
            >
              Edit
            </button>
            <button
              type="button"
              className={styles.actionButton}
              onClick={() => {/* TODO: Implement delete */}}
              aria-label="Delete comment"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
