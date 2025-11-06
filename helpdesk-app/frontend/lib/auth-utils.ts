import { AxiosError } from 'axios';

/**
 * Auth utilities for handling authentication across the application
 */

// Types for auth errors
export type AuthErrorType = 'expired' | 'invalid' | 'unauthorized' | 'forbidden' | 'network' | 'unknown';

/**
 * Get token from local storage
 */
export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

/**
 * Save token to local storage
 */
export const saveToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('token', token);
};

/**
 * Remove token from local storage
 */
export const removeToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
};

/**
 * Check if user is logged in
 */
export const isAuthenticated = (): boolean => {
  return !!getToken();
};

/**
 * Handle authentication errors from API
 * @returns Object with error type and message
 */
export const handleAuthError = (error: unknown): { type: AuthErrorType; message: string } => {
  // Default error response
  let errorType: AuthErrorType = 'unknown';
  let errorMessage = 'An unknown error occurred during authentication';

  // Process Axios errors
  if (error && typeof error === 'object' && 'isAxiosError' in error && error.isAxiosError) {
    const axiosError = error as AxiosError;
    
    if (axiosError.response) {
      // Server responded with an error status
      switch (axiosError.response.status) {
        case 401:
          errorType = 'unauthorized';
          errorMessage = 'Your session has expired. Please log in again.';
          break;
        case 403:
          errorType = 'forbidden';
          errorMessage = 'You do not have permission to access this resource.';
          break;
        default:
          errorType = 'unknown';
          errorMessage = `Server error: ${axiosError.response.statusText}`;
      }

      // Check for specific error messages from the backend
      const data = axiosError.response.data as any;
      if (data && data.message) {
        errorMessage = data.message;
      }
    } else if (axiosError.request) {
      // Request was made but no response received
      errorType = 'network';
      errorMessage = 'Network error. Cannot connect to the server.';
    }
  }

  return {
    type: errorType,
    message: errorMessage
  };
};

/**
 * Redirect to login page with appropriate error message
 */
export const redirectToLogin = (errorType?: AuthErrorType): void => {
  if (typeof window === 'undefined') return;
  
  let queryParam = '';
  
  if (errorType) {
    queryParam = `?error=${errorType}`;
  }
  
  window.location.href = `/login${queryParam}`;
};
