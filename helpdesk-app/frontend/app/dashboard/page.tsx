'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api, { dashboardApi } from '../../lib/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import styles from './dashboard.module.css';

// Helper function to calculate time ago
function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  let interval = seconds / 31536000; // 60 * 60 * 24 * 365

  if (interval > 1) {
    const years = Math.floor(interval);
    return `${years} ${years === 1 ? 'year' : 'years'} ago`;
  }
  interval = seconds / 2592000; // 60 * 60 * 24 * 30
  if (interval > 1) {
    const months = Math.floor(interval);
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }
  interval = seconds / 86400; // 60 * 60 * 24
  if (interval > 1) {
    const days = Math.floor(interval);
    return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }
  interval = seconds / 3600; // 60 * 60
  if (interval > 1) {
    const hours = Math.floor(interval);
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }
  interval = seconds / 60;
  if (interval > 1) {
    const minutes = Math.floor(interval);
    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
  }
  return `${Math.floor(seconds)} ${Math.floor(seconds) === 1 ? 'second' : 'seconds'} ago`;
}

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  averageResolutionTimeInDays: number;
  ticketsByStatus: Record<string, number>;
  ticketsByPriority: Record<string, number>;
  ticketsByCategory: Record<string, number>;
  ticketsCreatedByMonth: Record<string, number>;
  ticketsResolvedByMonth: Record<string, number>;
}

interface Ticket {
  id: number;
  title: string;
  status: string;
  priority: string;
  category: string;
  createdAt: string;
  createdBy: { 
    id: number;
    username: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
  assignedTo?: { 
    id: number;
    username: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
  description: string;
  resolvedAt?: string;
  closedAt?: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTickets, setRecentTickets] = useState<Ticket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketsError, setTicketsError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === 'ADMIN';
  const isTechnician = user?.role === 'TECHNICIAN';

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setError(null);
        const endpoint = isAdmin || isTechnician ? '/dashboard/stats' : '/dashboard/user-stats';
        console.log('Fetching dashboard stats from:', endpoint);
        console.log('User role:', user?.role);
        
        const response = await api.get(endpoint);
        console.log('Dashboard response:', response.data);
        setStats(response.data);
      } catch (err: any) {
        console.error('Error fetching dashboard stats:', err);
        console.error('Error response:', err.response?.data);
        console.error('Error status:', err.response?.status);
        
        let errorMessage = 'Failed to load dashboard statistics';
        if (err.response?.status === 401) {
          errorMessage = 'Authentication required. Please log in again.';
        } else if (err.response?.status === 403) {
          errorMessage = 'Access denied. You do not have permission to view dashboard statistics.';
        } else if (err.response?.status === 404) {
          errorMessage = 'Dashboard endpoint not found. Please contact support.';
        } else if (err.response?.data?.message) {
          errorMessage = err.response.data.message;
        }
        
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    const fetchRecentTickets = async () => {
      try {
        setTicketsError(null);
        setTicketsLoading(true);
        console.log('Fetching recent tickets');
        
        const response = await dashboardApi.getRecentTickets(3); // Get 3 most recent tickets
        console.log('Recent tickets response:', response.data);
        setRecentTickets(response.data.content || []);
      } catch (err: any) {
        console.error('Error fetching recent tickets:', err);
        setTicketsError('Failed to load recent tickets');
        setRecentTickets([]);
      } finally {
        setTicketsLoading(false);
      }
    };

    if (user) {
      fetchDashboardStats();
      fetchRecentTickets();
    }
  }, [isAdmin, isTechnician, user]);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p className={styles.loadingText}>Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorIcon}>⚠️</div>
        <h2 className={styles.errorTitle}>Error Loading Dashboard</h2>
        <p className={styles.errorMessage}>{error}</p>
        <button 
          className={styles.retryButton}
          onClick={() => {
            setError(null);
            setLoading(true);
            const fetchDashboardStats = async () => {
              try {
                setError(null);
                const endpoint = isAdmin || isTechnician ? '/dashboard/stats' : '/dashboard/user-stats';
                const response = await api.get(endpoint);
                setStats(response.data);
              } catch (err: any) {
                console.error('Error fetching dashboard stats:', err);
                let errorMessage = 'Failed to load dashboard statistics';
                if (err.response?.status === 401) {
                  errorMessage = 'Authentication required. Please log in again.';
                } else if (err.response?.status === 403) {
                  errorMessage = 'Access denied. You do not have permission to view dashboard statistics.';
                } else if (err.response?.status === 404) {
                  errorMessage = 'Dashboard endpoint not found. Please contact support.';
                } else if (err.response?.data?.message) {
                  errorMessage = err.response.data.message;
                }
                setError(errorMessage);
              } finally {
                setLoading(false);
              }
            };
            fetchDashboardStats();
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className={styles.emptyContainer}>
        <div className={styles.emptyIcon}>📊</div>
        <h2 className={styles.emptyTitle}>No Data Available</h2>
        <p className={styles.emptyMessage}>Dashboard statistics are not available at the moment.</p>
      </div>
    );
  }

  // Prepare chart data
  const statusChartData = {
    labels: Object.keys(stats.ticketsByStatus || {}),
    datasets: [
      {
        label: 'Tickets by Status',
        data: Object.values(stats.ticketsByStatus || {}),
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const priorityChartData = {
    labels: Object.keys(stats.ticketsByPriority || {}),
    datasets: [
      {
        label: 'Tickets by Priority',
        data: Object.values(stats.ticketsByPriority || {}),
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 99, 132, 0.6)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Monthly tickets chart data
  const monthlyChartData = {
    labels: Object.keys(stats.ticketsCreatedByMonth || {}),
    datasets: [
      {
        label: 'Tickets Created',
        data: Object.values(stats.ticketsCreatedByMonth || {}),
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        tension: 0.1,
      },
      {
        label: 'Tickets Resolved',
        data: Object.values(stats.ticketsResolvedByMonth || {}),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1,
      },
    ],
  };

  return (
    <div className={styles.dashboard}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.container}>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageSubtitle}>
            Welcome back, {user?.firstName || user?.username}!
          </p>
        </div>
      </div>

      <div className={styles.container}>
        {/* KPI Cards */}
        <div className={styles.kpiGrid}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiHeader}>
              <div className={styles.kpiIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className={styles.kpiLabel}>Total Tickets</span>
            </div>
            <div className={styles.kpiValue}>{stats.totalTickets}</div>
            <div className={styles.kpiChange}>
              <span className="positive">+12% from last month</span>
            </div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiHeader}>
              <div className={`${styles.kpiIcon} ${styles.warning}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className={styles.kpiLabel}>Open Tickets</span>
            </div>
            <div className={styles.kpiValue}>{stats.openTickets + stats.inProgressTickets}</div>
            <div className={styles.kpiChange}>
              <span className="negative">-5% from last week</span>
            </div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiHeader}>
              <div className={`${styles.kpiIcon} ${styles.success}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className={styles.kpiLabel}>Resolved</span>
            </div>
            <div className={styles.kpiValue}>{stats.resolvedTickets + stats.closedTickets}</div>
            <div className={styles.kpiChange}>
              <span className="positive">+18% from last month</span>
            </div>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiHeader}>
              <div className={`${styles.kpiIcon} ${styles.info}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className={styles.kpiLabel}>Avg. Resolution</span>
            </div>
            <div className={styles.kpiValue}>
              {stats.averageResolutionTimeInDays?.toFixed(1) || 'N/A'}
              <span className={styles.kpiUnit}>days</span>
            </div>
            <div className={styles.kpiChange}>
              <span className="positive">-2.3 days improved</span>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className={styles.chartsGrid}>
          {/* Status Distribution */}
          <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
              <h3 className={styles.chartTitle}>Ticket Status Distribution</h3>
            </div>
            <div className={styles.chartContainer}>
              <Doughnut 
                data={statusChartData} 
                options={{ 
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        padding: 20,
                        usePointStyle: true,
                        font: {
                          family: 'Inter',
                          size: 12
                        }
                      }
                    }
                  }
                }} 
              />
            </div>
          </div>

          {/* Priority Distribution */}
          <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
              <h3 className={styles.chartTitle}>Ticket Priority Distribution</h3>
            </div>
            <div className={styles.chartContainer}>
              <Doughnut 
                data={priorityChartData} 
                options={{ 
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        padding: 20,
                        usePointStyle: true,
                        font: {
                          family: 'Inter',
                          size: 12
                        }
                      }
                    }
                  }
                }} 
              />
            </div>
          </div>

          {/* Monthly Trends */}
          <div className={`${styles.chartCard} ${styles.fullWidth}`}>
            <div className={styles.chartHeader}>
              <h3 className={styles.chartTitle}>Monthly Ticket Trends</h3>
              <div className={styles.chartActions}>
                <button className={styles.chartButton}>Last 6 months</button>
                <button className={styles.chartButton}>Last year</button>
              </div>
            </div>
            <div className={styles.chartContainer}>
              <Line 
                data={monthlyChartData} 
                options={{ 
                  maintainAspectRatio: false,
                  responsive: true,
                  plugins: {
                    legend: {
                      position: 'top',
                      labels: {
                        padding: 20,
                        usePointStyle: true,
                        font: {
                          family: 'Inter',
                          size: 12
                        }
                      }
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                      }
                    },
                    x: {
                      grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                      }
                    }
                  }
                }} 
              />
            </div>
          </div>
        </div>

        {/* Recent Activity & Alerts */}
        <div className={styles.activityGrid}>
          <div className={styles.activityCard}>
            <div className={styles.activityHeader}>
              <h3 className={styles.activityTitle}>Recent Tickets</h3>
              <a href="/tickets" className={styles.viewAllLink}>View All</a>
            </div>
            <div className={styles.activityList}>
              {ticketsLoading ? (
                <div className={styles.loadingContainer} style={{ minHeight: '120px' }}>
                  <div className={styles.spinner} style={{ width: '1.5rem', height: '1.5rem' }}></div>
                  <p className={styles.loadingText}>Loading recent tickets...</p>
                </div>
              ) : ticketsError ? (
                <div className={styles.errorContainer} style={{ minHeight: '120px', padding: '1rem' }}>
                  <p className={styles.errorMessage}>{ticketsError}</p>
                  <button 
                    className={styles.retryButton} 
                    onClick={() => window.location.reload()}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}
                  >
                    Retry
                  </button>
                </div>
              ) : recentTickets.length === 0 ? (
                <div className={styles.emptyContainer} style={{ minHeight: '120px', padding: '1rem' }}>
                  <p className={styles.emptyMessage}>No tickets found</p>
                  <a 
                    href="/tickets/new" 
                    className={styles.retryButton}
                    style={{ padding: '0.5rem 1rem', fontSize: '0.75rem', textDecoration: 'none' }}
                  >
                    Create Ticket
                  </a>
                </div>
              ) : (
                recentTickets.map(ticket => {
                  // Determine the priority style
                  let priorityStyle = styles.low;
                  if (ticket.priority === 'HIGH') priorityStyle = styles.high;
                  if (ticket.priority === 'MEDIUM') priorityStyle = styles.medium;
                  
                  // Format the date
                  const createdDate = new Date(ticket.createdAt);
                  const timeAgo = getTimeAgo(createdDate);
                  
                  // Get the creator name
                  const creatorName = ticket.createdBy.firstName && ticket.createdBy.lastName ? 
                    `${ticket.createdBy.firstName} ${ticket.createdBy.lastName}` : 
                    ticket.createdBy.username;
                    
                  return (
                    <div key={ticket.id} className={styles.activityItem}>
                      <div className={styles.activityIcon}>
                        <span className={`${styles.statusBadge} ${priorityStyle}`}>
                          {ticket.priority.substring(0, 3)}
                        </span>
                      </div>
                      <div className={styles.activityContent}>
                        <a href={`/tickets/${ticket.id}`} className={styles.activityTitle}>
                          {ticket.title}
                        </a>
                        <p className={styles.activityMeta}>
                          Created {timeAgo} by {creatorName}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {isAdmin || isTechnician ? (
            <div className={styles.alertsCard}>
              <div className={styles.alertsHeader}>
                <h3 className={styles.alertsTitle}>SLA Alerts</h3>
                <span className={styles.alertsBadge}>3</span>
              </div>
              <div className={styles.alertsList}>
                <div className={styles.alertItem}>
                  <div className={styles.alertIcon}>⚠️</div>
                  <div className={styles.alertContent}>
                    <p className={styles.alertTitle}>Ticket #1234 - SLA breach in 2 hours</p>
                    <p className={styles.alertMeta}>High priority • Assigned to Tech Team</p>
                  </div>
                </div>
                <div className={styles.alertItem}>
                  <div className={styles.alertIcon}>🔴</div>
                  <div className={styles.alertContent}>
                    <p className={styles.alertTitle}>Ticket #1235 - SLA already breached</p>
                    <p className={styles.alertMeta}>Critical • Unassigned</p>
                  </div>
                </div>
                <div className={styles.alertItem}>
                  <div className={styles.alertIcon}>⏰</div>
                  <div className={styles.alertContent}>
                    <p className={styles.alertTitle}>Ticket #1236 - Response due in 1 hour</p>
                    <p className={styles.alertMeta}>Medium priority • Assigned to you</p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
