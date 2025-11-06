'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTicket } from '@/hooks/useTicket';
import { useTicketMutations } from '@/hooks/useTicketMutations';
import { TicketDetails, TicketStatus, AssignmentRequest, User as TypedUser } from '@/lib/types';
import { canPerformAction } from '@/lib/permissions';

// Components
import Header from '@/components/ticket/Header';
import MetaPanel from '@/components/ticket/MetaPanel';
import Tabs from '@/components/ticket/Tabs';
import OverviewTab from '@/components/ticket/OverviewTab';
import ActivityTab from '@/components/ticket/ActivityTab';
import SlaTab from '@/components/ticket/SlaTab';
import AuditTab from '@/components/ticket/AuditTab';

import styles from './ticketDetails.module.css';

export default function TicketDetailPage({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');

  // Get ticket ID from params
  const ticketId = params.id;

  // Use our custom hooks
  const { ticket, loading, error, refreshTicket } = useTicket(parseInt(ticketId));
  const { 
    updateStatus, 
    assignTicket, 
    deleteTicket, 
    addComment,
    isLoading: mutationLoading 
  } = useTicketMutations();

  // Loading state
  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <span>Loading ticket details...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !ticket) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <h2>Error Loading Ticket</h2>
          <p>{error || 'Ticket not found'}</p>
          <button 
            onClick={() => router.push('/tickets')}
            className={styles.backButton}
          >
            ← Back to Tickets
          </button>
        </div>
      </div>
    );
  }

  // Handle tab change
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
  };

  // Handle status update
  const handleStatusUpdate = async (newStatus: TicketStatus) => {
    await updateStatus(parseInt(ticketId), { status: newStatus }, refreshTicket);
  };

  // Handle assignment update
  const handleAssignmentUpdate = async (userId: number | null) => {
    if (userId === null) {
      // Handle unassignment case if needed
      return;
    }
    const request: AssignmentRequest = { assigneeId: userId };
    await assignTicket(parseInt(ticketId), request, refreshTicket);
  };

  // Handle ticket deletion
  const handleDelete = async () => {
    await deleteTicket(parseInt(ticketId));
  };

  // Handle comment submission
  const handleCommentSubmit = async (content: string, isInternal: boolean, attachments?: File[]) => {
    await addComment(parseInt(ticketId), { content, isInternal }, refreshTicket);
  };

  // Cast user to the TypedUser type to ensure compatibility
  const typedUser = user ? {
    ...user,
    role: user.role as TypedUser['role']
  } : null;
  
  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewTab 
            ticket={ticket}
            currentUser={typedUser!}
            onCommentAdd={handleCommentSubmit}
          />
        );
      case 'activity':
        return (
          <ActivityTab 
            ticket={ticket}
            currentUser={typedUser!}
          />
        );
      case 'sla':
        return (
          <SlaTab 
            ticket={ticket}
            currentUser={typedUser!}
          />
        );
      case 'audit':
        return (
          <AuditTab 
            ticket={ticket}
            currentUser={typedUser!}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.layout}>
        {/* Main Content */}
        <div className={styles.mainContent}>
          {/* Header */}
          <Header
            ticket={ticket}
            currentUser={typedUser!}
            onStatusChange={handleStatusUpdate}
            onAssignToMe={() => handleAssignmentUpdate(user!.id)}
            onDelete={handleDelete}
            onRefresh={refreshTicket}
            loading={mutationLoading}
          />

          {/* Tabs */}
          <Tabs
            ticket={ticket}
            currentUser={typedUser!}
            onCommentAdd={handleCommentSubmit}
          />

          {/* Tab Content */}
          <div className={styles.tabContent}>
            {renderTabContent()}
          </div>
        </div>

        {/* Sidebar */}
        <div className={styles.sidebar}>
          <MetaPanel
            ticket={ticket}
            currentUser={typedUser!}
            onAssigneeChange={user => user ? handleAssignmentUpdate(user.id) : handleAssignmentUpdate(null)}
            loading={mutationLoading}
          />
        </div>
      </div>
    </div>
  );
}
