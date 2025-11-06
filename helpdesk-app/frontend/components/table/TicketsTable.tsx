'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TicketListItem, User } from '@/lib/types';
import { formatRelativeTime, formatSLADue, getInitials, getUserColor } from '@/lib/format';
import StatusBadge from '@/components/shared/StatusBadge';
import PriorityChip from '@/components/shared/PriorityChip';
import styles from './ticketsTable.module.css';

interface TicketsTableProps {
  tickets: TicketListItem[];
  currentUser: User;
  onSort?: (field: string, direction: 'asc' | 'desc') => void;
  onQuickAction?: (ticketId: number, action: string) => void;
  loading?: boolean;
}

interface SortConfig {
  field: string;
  direction: 'asc' | 'desc';
}

export default function TicketsTable({ 
  tickets, 
  currentUser, 
  onSort, 
  onQuickAction,
  loading = false 
}: TicketsTableProps) {
  const router = useRouter();
  const [sortConfig, setSortConfig] = useState<SortConfig>({ field: 'createdAt', direction: 'desc' });
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  const handleSort = (field: string) => {
    const direction = sortConfig.field === field && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    setSortConfig({ field, direction });
    
    if (onSort) {
      onSort(field, direction);
    }
  };

  const handleRowClick = (ticketId: number) => {
    router.push(`/tickets/${ticketId}`);
  };

  const handleQuickAction = (e: React.MouseEvent, ticketId: number, action: string) => {
    e.stopPropagation();
    if (onQuickAction) {
      onQuickAction(ticketId, action);
    }
  };

  const canEditTicket = (ticket: TicketListItem): boolean => {
    if (currentUser.role === 'ADMIN') return true;
    if (currentUser.role === 'USER') {
      return (ticket.requester?.id === currentUser.id) && 
             (ticket.status === 'OPEN' && !ticket.assignee);
    }
    return false;
  };

  const canAssignTicket = (ticket: TicketListItem): boolean => {
    return currentUser.role === 'TECHNICIAN' || currentUser.role === 'ADMIN';
  };

  const canUpdateStatus = (ticket: TicketListItem): boolean => {
    if (currentUser.role === 'ADMIN') return true;
    if (currentUser.role === 'TECHNICIAN') {
      return !ticket.assignee || ticket.assignee.id === currentUser.id;
    }
    return false;
  };

  const getSortIcon = (field: string) => {
    if (sortConfig.field !== field) {
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={styles.sortIcon}>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
      );
    }
    
    return sortConfig.direction === 'asc' ? (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={`${styles.sortIcon} ${styles.active}`}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4" />
      </svg>
    ) : (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={`${styles.sortIcon} ${styles.active}`}>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8V20m0 0l4-4m-4 4l-4-4" />
      </svg>
    );
  };

  const renderQuickActions = (ticket: TicketListItem) => {
    const actions = [];

    if (canEditTicket(ticket)) {
      actions.push(
        <button
          key="edit"
          onClick={(e) => handleQuickAction(e, ticket.id, 'edit')}
          className={`${styles.quickAction} ${styles.edit}`}
          title="Edit ticket"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
      );
    }

    if (canAssignTicket(ticket) && !ticket.assignee) {
      actions.push(
        <button
          key="assign"
          onClick={(e) => handleQuickAction(e, ticket.id, 'assign-to-me')}
          className={`${styles.quickAction} ${styles.assign}`}
          title="Assign to me"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </button>
      );
    }

    if (canUpdateStatus(ticket)) {
      actions.push(
        <button
          key="status"
          onClick={(e) => handleQuickAction(e, ticket.id, 'update-status')}
          className={`${styles.quickAction} ${styles.status}`}
          title="Update status"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      );
    }

    if (currentUser.role === 'ADMIN') {
      actions.push(
        <button
          key="delete"
          onClick={(e) => handleQuickAction(e, ticket.id, 'delete')}
          className={`${styles.quickAction} ${styles.delete}`}
          title="Delete ticket"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      );
    }

    return actions;
  };

  if (loading) {
    return (
      <div className={styles.tableContainer}>
        <div className={styles.loadingTable}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.skeletonRow}>
              <div className={styles.skeleton}></div>
              <div className={styles.skeleton}></div>
              <div className={styles.skeleton}></div>
              <div className={styles.skeleton}></div>
              <div className={styles.skeleton}></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.tableContainer}>
      {/* Desktop Table */}
      <div className={styles.desktopTable}>
        <table className={styles.table}>
          <thead className={styles.tableHead}>
            <tr>
              <th 
                className={styles.sortableHeader}
                onClick={() => handleSort('id')}
              >
                ID {getSortIcon('id')}
              </th>
              <th className={styles.header}>Title</th>
              <th 
                className={styles.sortableHeader}
                onClick={() => handleSort('status')}
              >
                Status {getSortIcon('status')}
              </th>
              <th 
                className={styles.sortableHeader}
                onClick={() => handleSort('priority')}
              >
                Priority {getSortIcon('priority')}
              </th>
              <th className={styles.header}>Requester</th>
              <th className={styles.header}>Assignee</th>
              <th 
                className={styles.sortableHeader}
                onClick={() => handleSort('createdAt')}
              >
                Created {getSortIcon('createdAt')}
              </th>
              <th 
                className={styles.sortableHeader}
                onClick={() => handleSort('updatedAt')}
              >
                Updated {getSortIcon('updatedAt')}
              </th>
              <th 
                className={styles.sortableHeader}
                onClick={() => handleSort('slaDueAt')}
              >
                SLA Due {getSortIcon('slaDueAt')}
              </th>
              <th className={styles.header}>Actions</th>
            </tr>
          </thead>
          <tbody className={styles.tableBody}>
            {tickets.map((ticket) => {
              const slaInfo = formatSLADue(ticket.slaDueAt);
              const requesterName = ticket.requester?.name || 'Unknown User';
              return (
                <tr
                  key={ticket.id}
                  className={styles.tableRow}
                  onClick={() => handleRowClick(ticket.id)}
                  onMouseEnter={() => setHoveredRow(ticket.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <td className={styles.cell}>
                    <span className={styles.ticketId}>#{ticket.id}</span>
                  </td>
                  <td className={styles.cell}>
                    <span className={styles.ticketTitle} title={ticket.title}>
                      {ticket.title}
                    </span>
                  </td>
                  <td className={styles.cell}>
                    <StatusBadge status={ticket.status} size="sm" />
                  </td>
                  <td className={styles.cell}>
                    <PriorityChip priority={ticket.priority} size="sm" />
                  </td>
                  <td className={styles.cell}>
                    <div className={styles.userInfo}>
                      <div 
                        className={styles.avatar}
                        style={{ backgroundColor: getUserColor(requesterName) }}
                      >
                        {getInitials(requesterName)}
                      </div>
                      <span className={styles.userName}>{requesterName}</span>
                    </div>
                  </td>
                  <td className={styles.cell}>
                    {ticket.assignee ? (
                      <div className={styles.userInfo}>
                        <div 
                          className={styles.avatar}
                          style={{ backgroundColor: getUserColor(ticket.assignee.name) }}
                        >
                          {getInitials(ticket.assignee.name)}
                        </div>
                        <span className={styles.userName}>{ticket.assignee.name}</span>
                      </div>
                    ) : (
                      <span className={styles.unassigned}>Unassigned</span>
                    )}
                  </td>
                  <td className={styles.cell}>
                    <span className={styles.dateText} title={new Date(ticket.createdAt).toLocaleString()}>
                      {formatRelativeTime(ticket.createdAt)}
                    </span>
                  </td>
                  <td className={styles.cell}>
                    <span className={styles.dateText} title={new Date(ticket.updatedAt).toLocaleString()}>
                      {formatRelativeTime(ticket.updatedAt)}
                    </span>
                  </td>
                  <td className={styles.cell}>
                    {ticket.slaDueAt ? (
                      <span className={`${styles.slaText} ${styles[slaInfo.status]}`}>
                        {slaInfo.text}
                      </span>
                    ) : (
                      <span className={styles.noSla}>No SLA</span>
                    )}
                  </td>
                  <td className={styles.cell}>
                    <div className={`${styles.quickActions} ${hoveredRow === ticket.id ? styles.visible : ''}`}>
                      {renderQuickActions(ticket)}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className={styles.mobileCards}>
        {tickets.map((ticket) => {
          const slaInfo = formatSLADue(ticket.slaDueAt);
          const requesterName = ticket.requester?.name || 'Unknown User';
          return (
            <div
              key={ticket.id}
              className={styles.mobileCard}
              onClick={() => handleRowClick(ticket.id)}
            >
              <div className={styles.cardHeader}>
                <div className={styles.cardTitle}>
                  <span className={styles.ticketId}>#{ticket.id}</span>
                  <span className={styles.ticketTitle}>{ticket.title}</span>
                </div>
                <div className={styles.cardBadges}>
                  <StatusBadge status={ticket.status} size="sm" />
                  <PriorityChip priority={ticket.priority} size="sm" />
                </div>
              </div>
              
              <div className={styles.cardBody}>
                <div className={styles.cardRow}>
                  <span className={styles.cardLabel}>Requester:</span>
                  <div className={styles.userInfo}>
                    <div 
                      className={styles.avatar}
                      style={{ backgroundColor: getUserColor(requesterName) }}
                    >
                      {getInitials(requesterName)}
                    </div>
                    <span className={styles.userName}>{requesterName}</span>
                  </div>
                </div>
                
                <div className={styles.cardRow}>
                  <span className={styles.cardLabel}>Assignee:</span>
                  {ticket.assignee ? (
                    <div className={styles.userInfo}>
                      <div 
                        className={styles.avatar}
                        style={{ backgroundColor: getUserColor(ticket.assignee.name) }}
                      >
                        {getInitials(ticket.assignee.name)}
                      </div>
                      <span className={styles.userName}>{ticket.assignee.name}</span>
                    </div>
                  ) : (
                    <span className={styles.unassigned}>Unassigned</span>
                  )}
                </div>
                
                <div className={styles.cardRow}>
                  <span className={styles.cardLabel}>Created:</span>
                  <span className={styles.dateText}>{formatRelativeTime(ticket.createdAt)}</span>
                </div>
                
                {ticket.slaDueAt && (
                  <div className={styles.cardRow}>
                    <span className={styles.cardLabel}>SLA Due:</span>
                    <span className={`${styles.slaText} ${styles[slaInfo.status]}`}>
                      {slaInfo.text}
                    </span>
                  </div>
                )}
              </div>
              
              <div className={styles.cardActions}>
                {renderQuickActions(ticket)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
