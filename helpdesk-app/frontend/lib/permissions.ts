// Role-based permission utilities for ticket operations

import { User, Ticket, TicketStatus } from './types';

export type UserRole = 'USER' | 'TECHNICIAN' | 'ADMIN';

// Permission check functions
export const permissions = {
  // Can view ticket details
  canViewTicket: (user: User, ticket: Ticket): boolean => {
    if (user.role === 'ADMIN') return true;
    if (user.role === 'TECHNICIAN') return true;
    if (user.role === 'USER') {
      return ticket.createdBy?.id === user.id || ticket.assignedTo?.id === user.id;
    }
    return false;
  },

  // Can edit ticket basic info (title, description, priority, category)
  canEditTicket: (user: User, ticket: Ticket): boolean => {
    if (user.role === 'ADMIN') return true;
    if (user.role === 'USER') {
      return ticket.createdBy?.id === user.id && 
             [TicketStatus.OPEN].includes(ticket.status) &&
             !ticket.assignedTo;
    }
    return false;
  },

  // Can change ticket status
  canChangeStatus: (user: User, ticket: Ticket): boolean => {
    if (user.role === 'ADMIN') return true;
    if (user.role === 'TECHNICIAN') {
      return !ticket.assignedTo || ticket.assignedTo.id === user.id;
    }
    if (user.role === 'USER') {
      // Users can only close/reopen their own tickets in certain conditions
      return ticket.createdBy?.id === user.id && 
             [TicketStatus.RESOLVED, TicketStatus.CLOSED].includes(ticket.status);
    }
    return false;
  },

  // Can assign/reassign ticket
  canAssignTicket: (user: User, ticket: Ticket): boolean => {
    if (user.role === 'ADMIN') return true;
    if (user.role === 'TECHNICIAN') {
      // Technicians can assign unassigned tickets to themselves
      return !ticket.assignedTo;
    }
    return false;
  },

  // Can reassign ticket to someone else
  canReassignTicket: (user: User, ticket: Ticket): boolean => {
    return user.role === 'ADMIN';
  },

  // Can delete ticket
  canDeleteTicket: (user: User, ticket: Ticket): boolean => {
    return user.role === 'ADMIN';
  },

  // Can add public comments
  canAddPublicComment: (user: User, ticket: Ticket): boolean => {
    return permissions.canViewTicket(user, ticket);
  },

  // Can add internal comments (visible only to technicians/admins)
  canAddInternalComment: (user: User, ticket: Ticket): boolean => {
    return ['TECHNICIAN', 'ADMIN'].includes(user.role);
  },

  // Can view internal comments
  canViewInternalComments: (user: User): boolean => {
    return ['TECHNICIAN', 'ADMIN'].includes(user.role);
  },

  // Can add attachments
  canAddAttachments: (user: User, ticket: Ticket): boolean => {
    return permissions.canViewTicket(user, ticket) && 
           ![TicketStatus.CLOSED].includes(ticket.status);
  },

  // Can view audit trail
  canViewAuditTrail: (user: User): boolean => {
    return ['TECHNICIAN', 'ADMIN'].includes(user.role);
  },

  // Can view SLA details
  canViewSLA: (user: User): boolean => {
    return ['TECHNICIAN', 'ADMIN'].includes(user.role);
  },

  // Can escalate ticket
  canEscalateTicket: (user: User, ticket: Ticket): boolean => {
    if (user.role === 'ADMIN') return true;
    if (user.role === 'TECHNICIAN') {
      return ticket.assignedTo?.id === user.id;
    }
    return false;
  }
};

// Get available actions for a user on a ticket
export function getAvailableActions(user: User, ticket: Ticket): string[] {
  const actions: string[] = [];

  if (permissions.canEditTicket(user, ticket)) {
    actions.push('edit');
  }

  if (permissions.canChangeStatus(user, ticket)) {
    actions.push('change-status');
  }

  if (permissions.canAssignTicket(user, ticket)) {
    actions.push('assign-to-me');
  }

  if (permissions.canReassignTicket(user, ticket)) {
    actions.push('reassign');
  }

  if (permissions.canDeleteTicket(user, ticket)) {
    actions.push('delete');
  }

  if (permissions.canEscalateTicket(user, ticket)) {
    actions.push('escalate');
  }

  return actions;
}

// Check if user can perform specific action
export function canPerformAction(user: User, ticket: Ticket, action: string): boolean {
  switch (action) {
    case 'edit':
      return permissions.canEditTicket(user, ticket);
    case 'change-status':
      return permissions.canChangeStatus(user, ticket);
    case 'assign-to-me':
      return permissions.canAssignTicket(user, ticket);
    case 'reassign':
      return permissions.canReassignTicket(user, ticket);
    case 'delete':
      return permissions.canDeleteTicket(user, ticket);
    case 'escalate':
      return permissions.canEscalateTicket(user, ticket);
    case 'add-public-comment':
      return permissions.canAddPublicComment(user, ticket);
    case 'add-internal-comment':
      return permissions.canAddInternalComment(user, ticket);
    case 'add-attachments':
      return permissions.canAddAttachments(user, ticket);
    default:
      return false;
  }
}
