import { useState } from 'react';
import { TicketStatus, StatusUpdateRequest, AssignmentRequest } from '@/lib/types';
import { ticketDetailsApi } from '@/lib/api';

interface MutationState {
  loading: boolean;
  error: string | null;
}

export function useTicketMutations() {
  const [statusState, setStatusState] = useState<MutationState>({ loading: false, error: null });
  const [assignState, setAssignState] = useState<MutationState>({ loading: false, error: null });
  const [deleteState, setDeleteState] = useState<MutationState>({ loading: false, error: null });
  const [commentState, setCommentState] = useState<MutationState>({ loading: false, error: null });

  // Update ticket status
  const updateStatus = async (
    ticketId: number, 
    request: StatusUpdateRequest,
    onSuccess?: () => void,
    onError?: () => void
  ) => {
    try {
      setStatusState({ loading: true, error: null });
      await ticketDetailsApi.updateStatus(ticketId, request);
      setStatusState({ loading: false, error: null });
      onSuccess?.();
      return true;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to update status';
      setStatusState({ loading: false, error: errorMessage });
      onError?.();
      return false;
    }
  };

  // Assign ticket
  const assignTicket = async (
    ticketId: number,
    request: AssignmentRequest,
    onSuccess?: () => void,
    onError?: () => void
  ) => {
    try {
      setAssignState({ loading: true, error: null });
      await ticketDetailsApi.assignTicket(ticketId, request);
      setAssignState({ loading: false, error: null });
      onSuccess?.();
      return true;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to assign ticket';
      setAssignState({ loading: false, error: errorMessage });
      onError?.();
      return false;
    }
  };

  // Delete ticket
  const deleteTicket = async (
    ticketId: number,
    onSuccess?: () => void,
    onError?: () => void
  ) => {
    try {
      setDeleteState({ loading: true, error: null });
      await ticketDetailsApi.deleteTicket(ticketId);
      setDeleteState({ loading: false, error: null });
      onSuccess?.();
      return true;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete ticket';
      setDeleteState({ loading: false, error: errorMessage });
      onError?.();
      return false;
    }
  };

  // Add comment
  const addComment = async (
    ticketId: number,
    commentData: any,
    onSuccess?: (comment: any) => void,
    onError?: () => void
  ) => {
    try {
      setCommentState({ loading: true, error: null });
      const response = await ticketDetailsApi.addComment(ticketId, commentData);
      setCommentState({ loading: false, error: null });
      onSuccess?.(response.data);
      return response.data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to add comment';
      setCommentState({ loading: false, error: errorMessage });
      onError?.();
      return null;
    }
  };

  // Clear errors
  const clearErrors = () => {
    setStatusState(prev => ({ ...prev, error: null }));
    setAssignState(prev => ({ ...prev, error: null }));
    setDeleteState(prev => ({ ...prev, error: null }));
    setCommentState(prev => ({ ...prev, error: null }));
  };

  return {
    // Status operations
    updateStatus,
    statusLoading: statusState.loading,
    statusError: statusState.error,

    // Assignment operations
    assignTicket,
    assignLoading: assignState.loading,
    assignError: assignState.error,

    // Delete operations
    deleteTicket,
    deleteLoading: deleteState.loading,
    deleteError: deleteState.error,

    // Comment operations
    addComment,
    commentLoading: commentState.loading,
    commentError: commentState.error,

    // Utility
    clearErrors,
    isLoading: statusState.loading || assignState.loading || deleteState.loading || commentState.loading
  };
}
