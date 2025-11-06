'use client';

import { TicketDetails, User } from '@/lib/types';
import { permissions } from '@/lib/permissions';
import FileAttachmentList from '@/components/shared/FileAttachmentList';
import Comments from './comments/Comments';
import styles from './overviewTab.module.css';

interface OverviewTabProps {
  ticket: TicketDetails;
  currentUser: User;
  onCommentAdd: (content: string, isInternal: boolean, attachments?: File[]) => void;
}

export default function OverviewTab({
  ticket,
  currentUser,
  onCommentAdd
}: OverviewTabProps) {
  const canAddAttachments = permissions.canAddAttachments(currentUser, ticket);

  const handleFileUpload = (files: File[]) => {
    // TODO: Implement file upload
    console.log('Files to upload:', files);
  };

  return (
    <div className={styles.container}>
      {/* Description Section */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Description</h3>
        <div className={styles.description}>
          {ticket.description ? (
            <div 
              className={styles.descriptionContent}
              dangerouslySetInnerHTML={{ __html: ticket.description.replace(/\n/g, '<br>') }}
            />
          ) : (
            <div className={styles.emptyDescription}>
              <span className={styles.emptyIcon}>📝</span>
              <span className={styles.emptyText}>No description provided</span>
            </div>
          )}
        </div>
      </div>

      {/* Attachments Section */}
      <div className={styles.section}>
        <FileAttachmentList
          attachments={ticket.attachments}
          ticketId={ticket.id}
          canAdd={canAddAttachments}
          onUpload={handleFileUpload}
        />
      </div>

      {/* Comments Section */}
      <div className={styles.section}>
        <Comments
          ticketId={ticket.id}
          currentUser={currentUser}
          onCommentAdd={onCommentAdd}
        />
      </div>
    </div>
  );
}
