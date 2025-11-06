import axios, { AxiosResponse, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getToken, removeToken } from './auth-utils';

// Create axios instance with default config
const api = axios.create({
  baseURL: typeof window !== 'undefined' 
    ? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api')
    : 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
  // Add timeout to prevent hanging requests
  timeout: 30000, // 30 seconds
});

// Debug logging for development
const isDebug = process.env.NODE_ENV === 'development';

// Add a request interceptor to add auth token to requests
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken();
    
    if (token && config.headers) {
      // Add token to Authorization header using set() method which is always available
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    
    if (isDebug) {
      console.log(`🚀 Request: ${config.method?.toUpperCase()} ${config.url}`, { 
        headers: config.headers,
        hasToken: !!token
      });
    }
    
    return config;
  },
  (error) => {
    if (isDebug) {
      console.error('❌ Request error:', error);
    }
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors
api.interceptors.response.use(
  (response: AxiosResponse) => {
    if (isDebug) {
      console.log(`✅ Response: ${response.status} ${response.config.url}`, { 
        data: response.data 
      });
    }
    return response;
  },
  (error: AxiosError) => {
    // Enhanced error handling
    const errorDetails = {
      status: error.response?.status,
      url: error.config?.url,
      message: error.message,
      data: error.response?.data,
      code: error.code
    };
    
    // Always log critical errors even in production
    if (error.code === 'ECONNREFUSED' || error.code === 'ECONNABORTED' || !error.response) {
      console.error(`🔥 API Connection Error: ${error.message}`, errorDetails);
    }
    else if (isDebug) {
      console.error('❌ Response error:', errorDetails);
    }
    
    // Handle different error cases
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      switch (error.response.status) {
        case 401:
          // Unauthorized - remove token and redirect to login
          removeToken();
          if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            window.location.href = '/login?session=expired';
          }
          break;
        
        case 403:
          // Forbidden - user doesn't have permission
          if (typeof window !== 'undefined') {
            // Could redirect to access denied page or show an alert
            console.error('Access denied: You do not have permission to access this resource');
          }
          break;
          
        case 500:
        case 502:
        case 503:
        case 504:
          console.error(`Server error (${error.response.status}): The server encountered an error`);
          break;
      }
    } else if (error.request) {
      // The request was made but no response was received
      if (error.code === 'ECONNREFUSED') {
        console.error('Backend connection refused: The server is not running or not accessible');
      } else if (error.code === 'ECONNABORTED') {
        console.error('Request timeout: The connection to the server timed out');
      } else {
        console.error(`Network error: No response received from server (${error.code || 'unknown error'})`);
      }
    }
    
    return Promise.reject(error);
  }
);

// API methods for tickets
export const ticketsApi = {
  // Get tickets with filters and pagination
  getTickets: async (filters: any = {}) => {
    try {
      console.log('🔍 API: Getting tickets with filters:', filters);
      
      const params = new URLSearchParams();
      
      // Add pagination
      if (filters.page !== undefined) params.append('page', filters.page.toString());
      if (filters.size !== undefined) params.append('size', filters.size.toString());
      if (filters.sort) params.append('sort', filters.sort);
      
      // Add search filters
      if (filters.search) params.append('search', filters.search);
      if (filters.status && filters.status.length > 0) {
        filters.status.forEach(s => params.append('status', s));
      }
      if (filters.priority && filters.priority.length > 0) {
        filters.priority.forEach(p => params.append('priority', p));
      }
      if (filters.category) params.append('category', filters.category);
      if (filters.assigneeId) params.append('assigneeId', filters.assigneeId.toString());
      if (filters.from) params.append('from', filters.from);
      if (filters.to) params.append('to', filters.to);
      
      const url = `/tickets?${params.toString()}`;
      console.log('📡 API: Making request to:', url);
      console.log('🔗 Full URL:', `${api.defaults.baseURL}${url}`);
      
      // Test connection first
      try {
        await api.get('/auth/test', { timeout: 5000 });
        console.log('✅ Backend connection test successful');
      } catch (testError: any) {
        console.error('❌ Backend connection test failed:', testError);
        if (testError.code === 'ECONNREFUSED' || testError.message.includes('Network Error')) {
          throw new Error('Backend server is not running. Please start the backend server on port 8080.');
        }
      }
      
      const response = await api.get(url, {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        },
        timeout: parseInt(process.env.NEXT_PUBLIC_TICKETS_API_TIMEOUT || '60000')
      });
      
      console.log('✅ API: Tickets response received:', response.status);
      console.log('📊 Response data structure:', {
        hasContent: !!response.data?.content,
        contentLength: response.data?.content?.length || 0,
        totalElements: response.data?.totalElements || 0,
        page: response.data?.page,
        totalPages: response.data?.totalPages
      });
      
      return response;
    } catch (error: any) {
      console.error('❌ API: Error in getTickets:', error);
      
      // Enhanced error logging
      if (error.response) {
        console.error('📋 Response status:', error.response.status);
        console.error('📋 Response data:', error.response.data);
        console.error('📋 Response headers:', error.response.headers);
      } else if (error.request) {
        console.error('📋 Request made but no response:', error.request);
        console.error('📋 This usually means the server is not running or not reachable');
      } else {
        console.error('📋 Error setting up request:', error.message);
      }
      
      // Provide more specific error messages
      if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
        throw new Error('Cannot connect to server. Please ensure the backend server is running on port 8080.');
      } else if (error.code === 'ETIMEDOUT') {
        throw new Error('Request timed out. The server may be overloaded or not responding.');
      } else if (error.response?.status === 401) {
        throw new Error('Authentication failed. Please log in again.');
      } else if (error.response?.status === 403) {
        throw new Error('Access denied. You do not have permission to view tickets.');
      } else if (error.response?.status === 500) {
        throw new Error('Server error. Please try again later or contact support.');
      }
      
      throw error;
    }
  },

  // Get single ticket by ID
  getTicket: (id: number) => api.get(`/tickets/${id}`),

  // Create new ticket
  createTicket: (data: any) => api.post('/tickets', data),

  // Update ticket
  updateTicket: (id: number, data: any) => api.put(`/tickets/${id}`, data),

  // Delete ticket
  deleteTicket: (id: number) => api.delete(`/tickets/${id}`),

  // Assign ticket
  assignTicket: (id: number, assigneeId: number) => 
    api.put(`/tickets/${id}/assign`, { assigneeId }),

  // Update ticket status
  updateTicketStatus: (id: number, status: string) =>
    api.put(`/tickets/${id}/status`, { status }),

  // Get ticket comments
  getTicketComments: (id: number) => api.get(`/tickets/${id}/comments`),

  // Add comment to ticket
  addComment: (id: number, data: any) => api.post(`/tickets/${id}/comments`, data),
};

// API methods for categories and users
export const metaApi = {
  // Get all categories
  getCategories: () => api.get('/categories'),

  // Get users (optionally filtered by role)
  getUsers: (role?: string) => {
    const params = role ? `?role=${role}` : '';
    return api.get(`/users${params}`);
  },

  // Get current user
  getCurrentUser: () => api.get('/auth/me'),

  // Get technicians for assignee dropdown
  getTechnicians: () => api.get('/users?role=TECHNICIAN'),
};

// API methods for user profile
export const profileApi = {
  // Get current user profile
  getMe: () => api.get('/users/me'),

  // Update profile information
  updateMe: (data: { firstName?: string; lastName?: string; email?: string }) => 
    api.put('/users/me', data),

  // Change password
  changePassword: (data: { currentPassword: string; newPassword: string; confirmPassword: string }) =>
    api.put('/users/me/password', data),
};

// Ticket Details API
export const ticketDetailsApi = {
  // Get full ticket details
  getTicket: (id: number) => api.get(`/tickets/${id}?_=${Date.now()}`, {
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    }
  }),
  
  // Update ticket status
  updateStatus: (id: number, data: any) => api.patch(`/tickets/${id}/status`, data),
  
  // Assign ticket
  assignTicket: (id: number, data: any) => api.patch(`/tickets/${id}/assign`, data),
  
  // Update ticket fields
  updateTicket: (id: number, data: any) => api.patch(`/tickets/${id}`, data),
  
  // Delete ticket
  deleteTicket: (id: number) => api.delete(`/tickets/${id}`),
  
  // Get ticket comments
  getComments: (id: number) => api.get(`/tickets/${id}/comments`),
  
  // Add comment
  addComment: (id: number, data: any) => api.post(`/tickets/${id}/comments`, data),
  
  // Get ticket activities/history
  getActivities: (id: number) => api.get(`/tickets/${id}/history`),
  
  // Get ticket audit trail
  getAuditTrail: (id: number) => api.get(`/tickets/${id}/audit`),
  
  // Upload attachment
  uploadAttachment: (id: number, formData: FormData) => 
    api.post(`/tickets/${id}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  
  // Download attachment
  downloadAttachment: (ticketId: number, attachmentId: number) => 
    api.get(`/tickets/${ticketId}/attachments/${attachmentId}/download`, { responseType: 'blob' }),
};

// Dashboard API methods
export const dashboardApi = {
  // Get dashboard statistics
  getStats: () => api.get('/dashboard/stats'),
  
  // Get user-specific dashboard statistics
  getUserStats: () => api.get('/dashboard/user-stats'),
  
  // Get recent tickets
  getRecentTickets: (limit: number = 5) => api.get(`/tickets?page=0&size=${limit}&sort=createdAt,desc`, {
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    },
    timeout: 10000 // 10 seconds
  }),
  
  // Get technician performance (admin only)
  getTechnicianPerformance: () => api.get('/dashboard/technician-performance'),
};

export default api;
