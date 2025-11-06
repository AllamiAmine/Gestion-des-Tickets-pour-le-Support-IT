import { useState, useEffect } from 'react';
import { TicketDetails } from '@/lib/types';
import { ticketDetailsApi } from '@/lib/api';

interface UseTicketState {
  ticket: TicketDetails | null;
  loading: boolean;
  error: string | null;
}

export function useTicket(ticketId: number) {
  const [state, setState] = useState<UseTicketState>({
    ticket: null,
    loading: true,
    error: null
  });

  const fetchTicket = async () => {
    try {
      console.log('Fetching ticket with ID:', ticketId);
      setState(prev => ({ ...prev, loading: true, error: null }));
      const response = await ticketDetailsApi.getTicket(ticketId);
      console.log('Ticket response:', response.data);
      setState({
        ticket: response.data,
        loading: false,
        error: null
      });
    } catch (error: any) {
      console.error('Error fetching ticket:', error);
      console.error('Error response:', error.response);
      setState({
        ticket: null,
        loading: false,
        error: error.response?.data?.message || error.message || 'Failed to load ticket'
      });
    }
  };

  const refreshTicket = () => {
    fetchTicket();
  };

  // Optimistic update for ticket data
  const updateTicketOptimistic = (updates: Partial<TicketDetails>) => {
    if (state.ticket) {
      setState(prev => ({
        ...prev,
        ticket: prev.ticket ? { ...prev.ticket, ...updates } : null
      }));
    }
  };

  // Rollback optimistic update
  const rollbackTicketUpdate = () => {
    fetchTicket();
  };

  useEffect(() => {
    if (ticketId) {
      fetchTicket();
    }
  }, [ticketId]);

  // Refresh on visibility change (when user comes back to tab)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && state.ticket) {
        refreshTicket();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [state.ticket]);

  return {
    ticket: state.ticket,
    loading: state.loading,
    error: state.error,
    refreshTicket,
    updateTicketOptimistic,
    rollbackTicketUpdate
  };
}
