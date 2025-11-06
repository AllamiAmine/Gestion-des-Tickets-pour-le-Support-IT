'use client';

import { User } from '@/lib/types';
import { permissions } from '@/lib/permissions';
import { useComments } from '@/hooks/useComments';
import CommentItem from './CommentItem';
import CommentForm from './CommentForm';
import styles from './comments.module.css';

interface CommentsProps {
  ticketId: number;
  currentUser: User;
  onCommentAdd: (content: string, isInternal: boolean, attachments?: File[]) => void;
  className?: string;
}

export default function Comments({
  ticketId,
  currentUser,
  onCommentAdd,
  className = ''
}: CommentsProps) {
  const { comments, loading, error, refreshComments } = useComments(ticketId);

  const canAddPublicComment = permissions.canAddPublicComment(currentUser, { id: ticketId } as any);
  const canAddInternalComment = permissions.canAddInternalComment(currentUser, { id: ticketId } as any);
  const canViewInternalComments = permissions.canViewInternalComments(currentUser);

  // Filter comments based on user permissions
  const visibleComments = comments.filter(comment => 
    !comment.isInternal || canViewInternalComments
  );

  const handleCommentSubmit = async (content: string, isInternal: boolean, attachments?: File[]) => {
    try {
      await onCommentAdd(content, isInternal, attachments);
      refreshComments();
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  if (error) {
    return (
      <div className={`${styles.container} ${className}`}>
        <div className={styles.header}>
          <h3 className={styles.title}>Comments</h3>
        </div>
        <div className={styles.errorState}>
          <div className={styles.errorIcon}>⚠️</div>
          <div className={styles.errorText}>Failed to load comments</div>
          <button 
            onClick={refreshComments}
            className={styles.retryButton}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.container} ${className}`}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          Comments {visibleComments.length > 0 && `(${visibleComments.length})`}
        </h3>
      </div>

      {/* Comment Form */}
      {(canAddPublicComment || canAddInternalComment) && (
        <div className={styles.formSection}>
          <CommentForm
            onSubmit={handleCommentSubmit}
            canAddInternal={canAddInternalComment}
            currentUser={currentUser}
          />
        </div>
      )}

      {/* Comments List */}
      <div className={styles.commentsSection}>
        {loading && visibleComments.length === 0 ? (
          <div className={styles.loadingState}>
            <div className={styles.loadingSkeleton}>
              {[...Array(3)].map((_, index) => (
                <div key={index} className={styles.skeletonComment}>
                  <div className={styles.skeletonAvatar}></div>
                  <div className={styles.skeletonContent}>
                    <div className={styles.skeletonHeader}></div>
                    <div className={styles.skeletonText}></div>
                    <div className={styles.skeletonText}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : visibleComments.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>💬</div>
            <h4 className={styles.emptyTitle}>No Comments Yet</h4>
            <p className={styles.emptyMessage}>
              {canAddPublicComment || canAddInternalComment
                ? "Start the conversation by adding the first comment."
                : "Comments will appear here when they are added."
              }
            </p>
          </div>
        ) : (
          <div className={styles.commentsList}>
            {visibleComments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                currentUser={currentUser}
                showInternalBadge={canViewInternalComments}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
