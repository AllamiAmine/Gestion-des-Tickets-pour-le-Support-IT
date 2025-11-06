 'use client';

 import { useState, useEffect, useCallback } from 'react';
 import { useRouter, useSearchParams } from 'next/navigation';
 import Link from 'next/link';
 import { useAuth } from '@/contexts/AuthContext';
 import { 
   TicketListItem,
   TicketsResponse,
   CategoryOption,
   UserOption,
   TicketFilters,
   TicketCategory
 } from '@/lib/types';
 import { ticketsApi, metaApi } from '@/lib/api';
 import FiltersBar from '@/components/filters/FiltersBar';
 import TicketsTable from '@/components/table/TicketsTable';
 import Pagination from '@/components/shared/Pagination';
 import styles from './tickets.module.css';

 export default function TicketsPage() {
   const { user, isAuthenticated } = useAuth();
   const router = useRouter();
   const searchParams = useSearchParams();
   
   const [tickets, setTickets] = useState<TicketListItem[]>([]);
   const [pagination, setPagination] = useState({
     page: 0,
     size: 20,
     totalElements: 0,
     totalPages: 0
   });
   const [categories, setCategories] = useState<CategoryOption[]>([]);
   const [assignees, setAssignees] = useState<UserOption[]>([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   // Load initial data
   useEffect(() => {
     if (isAuthenticated) {
       loadMetadata();
       fetchTickets();
     }
   }, [isAuthenticated]);

   // Fetch tickets when URL params change
   useEffect(() => {
     if (isAuthenticated) {
       // Extract and remove refresh parameter if present
       const refresh = searchParams.get('refresh');
       if (refresh) {
         // Create new URLSearchParams without the refresh param
         const newParams = new URLSearchParams(searchParams.toString());
         newParams.delete('refresh');
         
         // Replace URL without the refresh parameter to avoid repeated refreshes
         if (newParams.toString()) {
           router.replace(`/tickets?${newParams.toString()}`, { scroll: false });
         } else {
           router.replace('/tickets', { scroll: false });
         }
       }
       
       fetchTickets();
     }
   }, [searchParams, isAuthenticated, router]);

   const loadMetadata = async () => {
     try {
       const [categoriesRes, usersRes] = await Promise.all([
         metaApi.getCategories(),
         metaApi.getUsers('TECHNICIAN')
       ]);

       // Transform categories for dropdown
       const categoryOptions: CategoryOption[] = Object.values(TicketCategory).map(category => ({
         value: category,
         label: category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())
       }));
       setCategories(categoryOptions);

       // Transform users for assignee dropdown
       const userOptions: UserOption[] = usersRes.data.map((user: any) => ({
         id: user.id,
         name: `${user.firstName} ${user.lastName}`.trim() || user.username,
         role: user.role
       }));
       setAssignees(userOptions);
     } catch (err) {
       console.error('Failed to load metadata:', err);
     }
   };

  const buildFiltersFromURL = (): TicketFilters => {
    return {
      search: searchParams.get('search') || undefined,
      status: searchParams.getAll('status') as any[] || undefined,
      priority: searchParams.getAll('priority') as any[] || undefined,
      category: (searchParams.get('category') as TicketCategory) || undefined,
      assigneeId: searchParams.get('assigneeId') ? Number(searchParams.get('assigneeId')) : undefined,
      from: searchParams.get('from') || undefined,
      to: searchParams.get('to') || undefined,
      page: Number(searchParams.get('page')) || 0,
      size: Number(searchParams.get('size')) || 20,
      sort: searchParams.get('sort') || 'createdAt,desc',
    };
  };

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError(null);

      const filters = buildFiltersFromURL();
      console.log('🔍 Fetching tickets with filters:', filters);

      const response = await ticketsApi.getTickets(filters);
      console.log('📋 Raw API response:', response);

      const data: TicketsResponse = response.data;
      console.log('🎟️ Tickets received:', data.content.length, 'tickets');
      console.log('📄 Ticket data:', data.content);

      if (data.content.length === 0 && data.totalElements > 0) {
        console.warn('⚠️ API reports tickets exist but returned empty content');
      }

      setTickets(data.content);
      setPagination({
        page: data.page,
        size: data.size,
        totalElements: data.totalElements,
        totalPages: data.totalPages,
      });
    } catch (err: any) {
      console.error('❌ Error fetching tickets:', err);
      let errorMessage = 'Failed to fetch tickets';
      if (err.message) {
        errorMessage = err.message;
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      }
      setError(errorMessage);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = useCallback((field: string, direction: 'asc' | 'desc') => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', `${field},${direction}`);
    params.set('page', '0');
    router.push(`?${params.toString()}`);
  }, [searchParams, router]);

  const handleQuickAction = useCallback(async (ticketId: number, action: string) => {
    try {
      switch (action) {
        case 'edit':
          router.push(`/tickets/${ticketId}/edit`);
          break;
        case 'assign-to-me':
          await ticketsApi.assignTicket(ticketId, user!.id);
          fetchTickets(); // Refresh data
          break;
        case 'update-status':
          // This would open a status update modal in a real app
          console.log('Update status for ticket', ticketId);
          break;
        case 'delete':
          if (confirm('Are you sure you want to delete this ticket?')) {
            await ticketsApi.deleteTicket(ticketId);
            fetchTickets(); // Refresh data
          }
          break;
      }
    } catch (err: any) {
      console.error('Quick action failed:', err);
      alert(err?.response?.data?.message || 'Action failed');
    }
  }, [user, router, fetchTickets]);

  if (!isAuthenticated) {
    return (
      <div className={styles.authRequired}>
        <div className={styles.authMessage}>
          <h2>Authentication Required</h2>
          <p>Please log in to view tickets.</p>
          <Link href="/login" className={styles.loginButton}>
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.ticketsPage}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.container}>
          <div className={styles.headerContent}>
            <div className={styles.headerText}>
              <h1 className={styles.pageTitle}>Tickets</h1>
              <p className={styles.pageSubtitle}>
                Manage and track IT support requests
              </p>
            </div>
            <div className={styles.headerButtons}>
              <button 
                onClick={() => {
                  router.push(`/tickets?refresh=${Date.now()}`);
                }}
                className={styles.refreshButton}
                title="Refresh ticket list"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={styles.buttonIcon}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
              <button
                onClick={() => router.push('/tickets/new')}
                className={styles.refreshButton}
                title="Create a new ticket"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={styles.buttonIcon}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Ticket
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.container}>
        {/* Filters */}
        <FiltersBar
          categories={categories}
          assignees={assignees}
          userRole={(user?.role as 'USER' | 'TECHNICIAN' | 'ADMIN') || 'USER'}
        />

        {/* Content */}
        {error ? (
          <div className={styles.errorContainer}>
            <div className={styles.errorContent}>
              <div className={styles.errorIcon}>⚠️</div>
              <h3 className={styles.errorTitle}>Failed to Load Tickets</h3>
              <p className={styles.errorMessage}>{error}</p>
              
              {/* Troubleshooting tips */}
              <div className={styles.troubleshootingTips}>
                <h4>Troubleshooting Steps:</h4>
                <ul>
                  <li>Check if the backend server is running</li>
                  <li>Verify database connection is working</li>
                  <li>Check browser console for detailed errors (F12)</li>
                  <li>Ensure you're authenticated properly</li>
                </ul>
              </div>
              
              <div className={styles.buttonGroup}>
                <button onClick={fetchTickets} className={styles.retryButton}>
                  Try Again
                </button>
                <button onClick={() => router.push('/dashboard')} className={styles.dashboardButton}>
                  Return to Dashboard
                </button>
              </div>
            </div>
          </div>
        ) : tickets && tickets.length === 0 && !loading ? (
          <div className={styles.emptyContainer}>
            <div className={styles.emptyContent}>
              <div className={styles.emptyIcon}>🎫</div>
              <h3 className={styles.emptyTitle}>No Tickets Found</h3>
              <p className={styles.emptyMessage}>
                {searchParams.toString() 
                  ? "No tickets match your current filters. Try adjusting your search criteria."
                  : "Get started by creating your first support ticket."
                }
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Results Summary */}
            {!loading && tickets && tickets.length > 0 && (
              <div className={styles.resultsHeader}>
                <p className={styles.resultsText}>
                  Showing {pagination.page * pagination.size + 1}-{Math.min((pagination.page + 1) * pagination.size, pagination.totalElements)} of {pagination.totalElements} tickets
                </p>
              </div>
            )}

            {/* Table */}
            <TicketsTable
              tickets={tickets || []}
              currentUser={user! as any}
              onSort={handleSort}
              onQuickAction={handleQuickAction}
              loading={loading}
            />

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                totalElements={pagination.totalElements}
                pageSize={pagination.size}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
