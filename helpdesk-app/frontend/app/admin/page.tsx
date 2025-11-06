'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../lib/api';
import { User } from '../../lib/types';
import ProtectedRoute from '../../components/ProtectedRoute';
import styles from './admin.module.css';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && <div className={styles.tabContent}>{children}</div>}
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [tabValue, setTabValue] = useState(0);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [stats, setStats] = useState({ totalUsers: 0, activeUsers: 0, totalTickets: 0, pendingTickets: 0 });
  
  // User management state
  const [openUserDialog, setOpenUserDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userFormData, setUserFormData] = useState({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'USER'
  });
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data);
      // Calculate stats
      setStats({
        totalUsers: response.data.length,
        activeUsers: response.data.filter((u: User) => u.role !== 'USER').length,
        totalTickets: 0, // TODO: fetch from tickets endpoint
        pendingTickets: 0 // TODO: fetch from tickets endpoint
      });
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenUserDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setUserFormData({
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        password: '', // Don't populate password for security
        role: user.role
      });
    } else {
      setEditingUser(null);
      setUserFormData({
        username: '',
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: 'USER'
      });
    }
    setOpenUserDialog(true);
  };

  const handleCloseUserDialog = () => {
    setOpenUserDialog(false);
  };

  const handleUserFormChange = (e: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
    const { name, value } = e.target as { name: string; value: string };
    setUserFormData({
      ...userFormData,
      [name]: value
    });
  };

  const handleSubmitUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingUser) {
        // Update existing user
        const payload = { ...userFormData };
        if (!payload.password) {
          delete payload.password; // Don't send empty password
        }
        await api.put(`/admin/users/${editingUser.id}`, payload);
        setSuccess(`User ${userFormData.username} updated successfully`);
      } else {
        // Create new user
        await api.post('/admin/users', userFormData);
        setSuccess(`User ${userFormData.username} created successfully`);
      }
      
      handleCloseUserDialog();
      fetchUsers(); // Refresh user list
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err: any) {
      console.error('Error saving user:', err);
      setError(err.response?.data?.message || 'Failed to save user');
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setError(null);
      }, 3000);
    }
  };

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;
    
    try {
      await api.delete(`/admin/users/${userToDelete.id}`);
      setSuccess(`User ${userToDelete.username} deleted successfully`);
      fetchUsers(); // Refresh user list
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err: any) {
      console.error('Error deleting user:', err);
      setError(err.response?.data?.message || 'Failed to delete user');
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setError(null);
      }, 3000);
    } finally {
      setDeleteConfirmOpen(false);
      setUserToDelete(null);
    }
  };

  const getRoleChipColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'error';
      case 'TECHNICIAN':
        return 'warning';
      case 'USER':
        return 'primary';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <ProtectedRoute allowedRoles={['ADMIN']}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.titleSection}>
              <h1>Admin Dashboard</h1>
              <p className={styles.subtitle}>Manage users, monitor system health, and configure settings</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.users}`}>👥</div>
            <div className={styles.statValue}>{stats.totalUsers}</div>
            <div className={styles.statLabel}>Total Users</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.active}`}>⚡</div>
            <div className={styles.statValue}>{stats.activeUsers}</div>
            <div className={styles.statLabel}>Staff Members</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.tickets}`}>🎫</div>
            <div className={styles.statValue}>{stats.totalTickets}</div>
            <div className={styles.statLabel}>Total Tickets</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.pending}`}>⏳</div>
            <div className={styles.statValue}>{stats.pendingTickets}</div>
            <div className={styles.statLabel}>Pending Tickets</div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className={`${styles.alert} ${styles.error}`}>
            <span className={styles.alertIcon}>⚠️</span>
            {error}
          </div>
        )}

        {success && (
          <div className={`${styles.alert} ${styles.success}`}>
            <span className={styles.alertIcon}>✅</span>
            {success}
          </div>
        )}

        {/* Main Content */}
        <div className={styles.mainContent}>
          <div className={styles.tabsContainer}>
            <ul className={styles.customTabs}>
              <li>
                <button 
                  className={`${styles.customTab} ${tabValue === 0 ? styles.active : ''}`}
                  onClick={() => setTabValue(0)}
                >
                  User Management
                </button>
              </li>
              <li>
                <button 
                  className={`${styles.customTab} ${tabValue === 1 ? styles.active : ''}`}
                  onClick={() => setTabValue(1)}
                >
                  System Settings
                </button>
              </li>
              <li>
                <button 
                  className={`${styles.customTab} ${tabValue === 2 ? styles.active : ''}`}
                  onClick={() => setTabValue(2)}
                >
                  Audit Logs
                </button>
              </li>
            </ul>
          </div>

          <TabPanel value={tabValue} index={0}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>User Management</h2>
              <button 
                className={styles.addButton}
                onClick={() => handleOpenUserDialog()}
              >
                <span>+</span>
                Add User
              </button>
            </div>

            {loading ? (
              <div className={styles.loadingContainer}>
                <div className={styles.spinner}></div>
              </div>
            ) : users.length === 0 ? (
              <div className={styles.emptyState}>
                <h3>No users found</h3>
                <p>Get started by adding your first user to the system.</p>
              </div>
            ) : (
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead className={styles.tableHeader}>
                    <tr>
                      <th>ID</th>
                      <th>Username</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className={styles.tableRow}>
                        <td className={styles.tableCell}>{user.id}</td>
                        <td className={styles.tableCell}>{user.username}</td>
                        <td className={styles.tableCell}>{`${user.firstName} ${user.lastName}`}</td>
                        <td className={styles.tableCell}>{user.email}</td>
                        <td className={styles.tableCell}>
                          <span className={`${styles.roleChip} ${styles[user.role.toLowerCase()]}`}>
                            {user.role}
                          </span>
                        </td>
                        <td className={styles.tableCell}>{user.createdAt ? formatDate(user.createdAt) : 'N/A'}</td>
                        <td className={styles.tableCell}>
                          <div className={styles.actionButtons}>
                            <button
                              className={`${styles.actionButton} ${styles.edit}`}
                              onClick={() => handleOpenUserDialog(user)}
                              title="Edit user"
                            >
                              ✏️
                            </button>
                            <button
                              className={`${styles.actionButton} ${styles.delete}`}
                              onClick={() => handleDeleteUser(user)}
                              title="Delete user"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>System Settings</h2>
            </div>
            <div className={styles.emptyState}>
              <h3>⚙️ System Configuration</h3>
              <p>System settings functionality will be implemented in a future update.</p>
            </div>
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Audit Logs</h2>
            </div>
            <div className={styles.emptyState}>
              <h3>📋 Activity Monitoring</h3>
              <p>Audit logs functionality will be implemented in a future update.</p>
            </div>
          </TabPanel>
        </div>

        {/* User Form Modal */}
        {openUserDialog && (
          <div className={styles.modal} onClick={(e) => e.target === e.currentTarget && handleCloseUserDialog()}>
            <div className={styles.modalContent}>
              <form onSubmit={handleSubmitUser}>
                <div className={styles.modalHeader}>
                  <h2 className={styles.modalTitle}>
                    {editingUser ? `Edit User: ${editingUser.username}` : 'Create New User'}
                  </h2>
                </div>
                
                <div className={styles.formGrid}>
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Username *</label>
                    <input
                      className={styles.formInput}
                      name="username"
                      value={userFormData.username}
                      onChange={handleUserFormChange}
                      required
                      disabled={!!editingUser}
                    />
                  </div>
                  
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Role *</label>
                    <select
                      className={styles.formSelect}
                      name="role"
                      value={userFormData.role}
                      onChange={handleUserFormChange}
                      required
                    >
                      <option value="USER">User</option>
                      <option value="TECHNICIAN">Technician</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>
                  
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>First Name *</label>
                    <input
                      className={styles.formInput}
                      name="firstName"
                      value={userFormData.firstName}
                      onChange={handleUserFormChange}
                      required
                    />
                  </div>
                  
                  <div className={styles.formField}>
                    <label className={styles.formLabel}>Last Name *</label>
                    <input
                      className={styles.formInput}
                      name="lastName"
                      value={userFormData.lastName}
                      onChange={handleUserFormChange}
                      required
                    />
                  </div>
                  
                  <div className={styles.formField} style={{gridColumn: '1 / -1'}}>
                    <label className={styles.formLabel}>Email *</label>
                    <input
                      className={styles.formInput}
                      name="email"
                      type="email"
                      value={userFormData.email}
                      onChange={handleUserFormChange}
                      required
                    />
                  </div>
                  
                  <div className={styles.formField} style={{gridColumn: '1 / -1'}}>
                    <label className={styles.formLabel}>
                      {editingUser ? 'Password (leave blank to keep current)' : 'Password *'}
                    </label>
                    <input
                      className={styles.formInput}
                      name="password"
                      type="password"
                      value={userFormData.password}
                      onChange={handleUserFormChange}
                      required={!editingUser}
                    />
                  </div>
                </div>
                
                <div className={styles.modalActions}>
                  <button type="button" className={`${styles.button} ${styles.secondary}`} onClick={handleCloseUserDialog}>
                    Cancel
                  </button>
                  <button type="submit" className={`${styles.button} ${styles.primary}`}>
                    {editingUser ? 'Update User' : 'Create User'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirmOpen && (
          <div className={styles.modal} onClick={(e) => e.target === e.currentTarget && setDeleteConfirmOpen(false)}>
            <div className={styles.modalContent}>
              <div className={styles.modalHeader}>
                <h2 className={styles.modalTitle}>Confirm Delete</h2>
              </div>
              
              <p>Are you sure you want to delete user "{userToDelete?.username}"? This action cannot be undone.</p>
              
              <div className={styles.modalActions}>
                <button 
                  type="button" 
                  className={`${styles.button} ${styles.secondary}`} 
                  onClick={() => setDeleteConfirmOpen(false)}
                >
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={`${styles.button} ${styles.danger}`} 
                  onClick={confirmDeleteUser}
                >
                  Delete User
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
