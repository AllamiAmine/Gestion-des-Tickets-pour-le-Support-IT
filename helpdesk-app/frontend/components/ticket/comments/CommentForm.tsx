'use client';

import { useState, useRef } from 'react';
import { User, CommentVisibility } from '@/lib/types';
import { getUserAvatarColor } from '@/lib/format';
import styles from './commentForm.module.css';

interface CommentFormProps {
  onSubmit: (content: string, isInternal: boolean, attachments?: File[]) => Promise<void>;
  canAddInternal: boolean;
  currentUser: User;
  placeholder?: string;
  className?: string;
}

export default function CommentForm({
  onSubmit,
  canAddInternal,
  currentUser,
  placeholder = "Add a comment...",
  className = ''
}: CommentFormProps) {
  const [content, setContent] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setContent(value);
    
    // Auto-resize
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachments(prev => [...prev, ...files]);
    // Reset input
    e.target.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      setError('Comment cannot be empty');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit(content.trim(), isInternal, attachments);
      
      // Reset form
      setContent('');
      setIsInternal(false);
      setAttachments([]);
      
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <form onSubmit={handleSubmit} className={`${styles.form} ${className}`}>
      <div className={styles.header}>
        <div className={styles.userInfo}>
          <div 
            className={styles.avatar}
            style={{ backgroundColor: getUserAvatarColor(currentUser.firstName, currentUser.lastName) }}
          >
            {currentUser.firstName[0]}{currentUser.lastName[0]}
          </div>
          <span className={styles.userName}>
            {currentUser.firstName} {currentUser.lastName}
          </span>
        </div>

        {canAddInternal && (
          <div className={styles.visibilityToggle}>
            <label className={styles.toggleLabel}>
              <input
                type="checkbox"
                checked={isInternal}
                onChange={(e) => setIsInternal(e.target.checked)}
                className={styles.toggleInput}
              />
              <span className={styles.toggleSlider}></span>
              <span className={styles.toggleText}>Internal Note</span>
            </label>
          </div>
        )}
      </div>

      <div className={styles.inputSection}>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleContentChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={styles.textarea}
          rows={3}
          disabled={isSubmitting}
          aria-label="Comment content"
        />

        {attachments.length > 0 && (
          <div className={styles.attachmentsList}>
            {attachments.map((file, index) => (
              <div key={index} className={styles.attachmentItem}>
                <div className={styles.attachmentInfo}>
                  <span className={styles.attachmentName}>{file.name}</span>
                  <span className={styles.attachmentSize}>
                    {formatFileSize(file.size)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeAttachment(index)}
                  className={styles.removeAttachment}
                  aria-label={`Remove ${file.name}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className={styles.error} role="alert">
            <span className={styles.errorIcon}>⚠️</span>
            <span className={styles.errorText}>{error}</span>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <div className={styles.actions}>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className={styles.fileInput}
            aria-label="Attach files"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSubmitting}
            className={styles.attachButton}
            aria-label="Attach files"
          >
            📎
          </button>
        </div>

        <div className={styles.submitSection}>
          <div className={styles.hint}>
            Press Ctrl+Enter to submit
          </div>
          <button
            type="submit"
            disabled={!content.trim() || isSubmitting}
            className={styles.submitButton}
          >
            {isSubmitting ? (
              <>
                <div className={styles.spinner} aria-hidden="true" />
                Posting...
              </>
            ) : (
              'Post Comment'
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
