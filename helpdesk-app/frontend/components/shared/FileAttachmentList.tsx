'use client';

import { TicketAttachment } from '@/lib/types';
import { formatFileSize, formatRelativeTime } from '@/lib/format';
import { ticketDetailsApi } from '@/lib/api';
import styles from './fileAttachmentList.module.css';

interface FileAttachmentListProps {
  attachments: TicketAttachment[];
  ticketId: number;
  canAdd?: boolean;
  onUpload?: (files: File[]) => void;
  className?: string;
}

export default function FileAttachmentList({
  attachments = [],
  ticketId,
  canAdd = false,
  onUpload,
  className = ''
}: FileAttachmentListProps) {
  
  const handleDownload = async (attachment: TicketAttachment) => {
    try {
      const response = await ticketDetailsApi.downloadAttachment(ticketId, attachment.id);
      
      // Create blob and download
      const blob = new Blob([response.data], { type: attachment.contentType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.originalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download attachment:', error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0 && onUpload) {
      onUpload(files);
    }
    // Reset input
    event.target.value = '';
  };

  const getFileIcon = (contentType: string): string => {
    if (contentType.startsWith('image/')) return '🖼️';
    if (contentType.startsWith('video/')) return '🎥';
    if (contentType.startsWith('audio/')) return '🎵';
    if (contentType.includes('pdf')) return '📄';
    if (contentType.includes('word') || contentType.includes('document')) return '📝';
    if (contentType.includes('excel') || contentType.includes('spreadsheet')) return '📊';
    if (contentType.includes('powerpoint') || contentType.includes('presentation')) return '📋';
    if (contentType.includes('zip') || contentType.includes('rar') || contentType.includes('archive')) return '📦';
    return '📎';
  };

  const isPreviewable = (contentType: string): boolean => {
    return contentType.startsWith('image/') || contentType.includes('pdf');
  };

  if (!attachments || attachments.length === 0 && !canAdd) {
    return null;
  }

  return (
    <div className={`${styles.container} ${className}`}>
      <div className={styles.header}>
        <h4 className={styles.title}>
          Attachments {attachments.length > 0 && `(${attachments.length})`}
        </h4>
        
        {canAdd && (
          <label className={styles.uploadButton}>
            <input
              type="file"
              multiple
              onChange={handleFileSelect}
              className={styles.fileInput}
              aria-label="Upload files"
            />
            <span className={styles.uploadIcon}>📎</span>
            <span>Add Files</span>
          </label>
        )}
      </div>

      {attachments.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📎</div>
          <p className={styles.emptyText}>No attachments yet</p>
          {canAdd && (
            <p className={styles.emptySubtext}>
              Click "Add Files" to attach documents, images, or other files
            </p>
          )}
        </div>
      ) : (
        <div className={styles.attachmentList}>
          {attachments.map((attachment) => (
            <div key={attachment.id} className={styles.attachmentItem}>
              <div className={styles.attachmentIcon}>
                {getFileIcon(attachment.contentType)}
              </div>
              
              <div className={styles.attachmentInfo}>
                <div className={styles.attachmentName}>
                  {attachment.originalName}
                </div>
                <div className={styles.attachmentMeta}>
                  <span className={styles.fileSize}>
                    {formatFileSize(attachment.size)}
                  </span>
                  <span className={styles.separator}>•</span>
                  <span className={styles.uploadTime}>
                    {formatRelativeTime(attachment.uploadedAt)}
                  </span>
                  <span className={styles.separator}>•</span>
                  <span className={styles.uploader}>
                    {attachment.uploadedBy.firstName} {attachment.uploadedBy.lastName}
                  </span>
                </div>
              </div>

              <div className={styles.attachmentActions}>
                {isPreviewable(attachment.contentType) && (
                  <button
                    type="button"
                    className={styles.actionButton}
                    onClick={() => handleDownload(attachment)}
                    aria-label="Preview file"
                  >
                    👁️
                  </button>
                )}
                
                <button
                  type="button"
                  className={styles.actionButton}
                  onClick={() => handleDownload(attachment)}
                  aria-label="Download file"
                >
                  ⬇️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
