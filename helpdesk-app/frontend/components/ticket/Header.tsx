'use client';

import { useState } from 'react';
import { TicketDetails, User, TicketStatus } from '@/lib/types';
import { permissions, canPerformAction } from '@/lib/permissions';
import { getNextStatuses, getStatusDisplayName } from '@/lib/status';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityChip from '@/components/shared/PriorityChip';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import styles from './header.module.css';

interface TicketHeaderProps {
  ticket: TicketDetails;
  currentUser: User;
  onStatusChange: (status: TicketStatus) => void;
  onAssignToMe: () => void;
  onDelete: () => void;
  onRefresh: () => void;
  loading?: boolean;
  className?: string;
}

export default function TicketHeader({
  ticket,
  currentUser,
  onStatusChange,
  onAssignToMe,
  onDelete,
  onRefresh,
  loading = false,
  className = ''
}: TicketHeaderProps) {
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const canChangeStatus = canPerformAction(currentUser, ticket, 'change-status');
  const canAssignToMe = canPerformAction(currentUser, ticket, 'assign-to-me');
  const canDelete = canPerformAction(currentUser, ticket, 'delete');
  const canEdit = permissions.canEditTicket(currentUser, ticket);

  const availableStatuses = getNextStatuses(ticket.status);

  const handleStatusChange = (newStatus: TicketStatus) => {
    onStatusChange(newStatus);
    setShowStatusMenu(false);
  };

  const handleDeleteConfirm = () => {
    onDelete();
    setShowDeleteDialog(false);
  };

  return (
    <>
      <div className={`${styles.header} ${className}`}>
        <div className={styles.titleSection}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>
              {ticket.title}
            </h1>
            <span className={styles.ticketId}>
              #{ticket.id}
            </span>
          </div>
          
          <div className={styles.badgeRow}>
            <StatusBadge status={ticket.status} size="md" />
            <PriorityChip priority={ticket.priority} size="md" />
          </div>
        </div>

        <div className={styles.actions}>
          {/* Refresh Button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className={`${styles.actionButton} ${styles.refreshButton}`}
            aria-label="Refresh ticket"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 8.00001C14 11.3137 11.3137 14 8 14C4.68629 14 2 11.3137 2 8.00001C2 4.6863 4.68629 2.00001 8 2.00001" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M8 5.00001L11 2.00001M11 2.00001L8 2.00001M11 2.00001V5.00001" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Refresh</span>
          </button>
          
          {/* Status Change Dropdown */}
          {canChangeStatus && availableStatuses.length > 0 && (
            <div className={styles.actionGroup}>
              <button
                type="button"
                onClick={() => setShowStatusMenu(!showStatusMenu)}
                disabled={loading}
                className={styles.actionButton}
                aria-label="Change status"
                aria-expanded={showStatusMenu}
                aria-haspopup="menu"
              >
                <span>Change Status</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              
              {showStatusMenu && (
                <div className={styles.dropdown} role="menu">
                  {availableStatuses.map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => handleStatusChange(status)}
                      className={styles.dropdownItem}
                      role="menuitem"
                    >
                      <StatusBadge status={status} size="sm" />
                      <span>{getStatusDisplayName(status)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Assign to Me */}
          {canAssignToMe && (
            <button
              type="button"
              onClick={onAssignToMe}
              disabled={loading}
              className={styles.actionButton}
              aria-label="Assign to me"
            >
              <span>Assign to Me</span>
            </button>
          )}

          {/* Edit Button */}
          {canEdit && (
            <button
              type="button"
              onClick={() => {/* TODO: Navigate to edit */}}
              disabled={loading}
              className={styles.actionButton}
              aria-label="Edit ticket"
            >
              <span>Edit</span>
            </button>
          )}

          {/* Delete Button */}
          {canDelete && (
            <button
              type="button"
              onClick={() => setShowDeleteDialog(true)}
              disabled={loading}
              className={`${styles.actionButton} ${styles.dangerButton}`}
              aria-label="Delete ticket"
            >
              <span>Delete</span>
            </button>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete Ticket"
        message={`Are you sure you want to delete ticket #${ticket.id}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        loading={loading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </>
  );
}
