// Format utilities for the helpdesk application

/**
 * Format date to relative time (e.g., "2 hours ago", "3 days ago")
 */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes === 1 ? '' : 's'} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;
  }

  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    return `${diffInWeeks} week${diffInWeeks === 1 ? '' : 's'} ago`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} month${diffInMonths === 1 ? '' : 's'} ago`;
  }

  const diffInYears = Math.floor(diffInDays / 365);
  return `${diffInYears} year${diffInYears === 1 ? '' : 's'} ago`;
}

/**
 * Format date to short format (e.g., "Aug 22, 2025")
 */
export function formatShortDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

/**
 * Format date to long format (e.g., "August 22, 2025 at 5:30 PM")
 */
export function formatLongDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

/**
 * Format date for input fields (YYYY-MM-DD)
 */
export function formatInputDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
}

/**
 * Check if SLA is breached or about to breach
 */
export function getSLAStatus(slaDueAt?: string): 'safe' | 'warning' | 'breached' {
  if (!slaDueAt) return 'safe';
  
  const slaDate = new Date(slaDueAt);
  const now = new Date();
  const diffInHours = (slaDate.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 0) return 'breached';
  if (diffInHours < 4) return 'warning';
  return 'safe';
}

/**
 * Format SLA due time with status
 */
export function formatSLADue(slaDueAt?: string): { text: string; status: 'safe' | 'warning' | 'breached' } {
  if (!slaDueAt) {
    return { text: 'No SLA', status: 'safe' };
  }

  const slaDate = new Date(slaDueAt);
  const now = new Date();
  const diffInMs = slaDate.getTime() - now.getTime();
  const status = getSLAStatus(slaDueAt);

  if (diffInMs < 0) {
    const overdue = Math.abs(diffInMs);
    const hours = Math.floor(overdue / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
      return { text: `${days}d overdue`, status };
    } else {
      return { text: `${hours}h overdue`, status };
    }
  }

  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInDays > 0) {
    return { text: `${diffInDays}d remaining`, status };
  } else {
    return { text: `${diffInHours}h remaining`, status };
  }
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Capitalize first letter of each word
 */
export function capitalizeWords(text: string): string {
  return text.replace(/\w\S*/g, (txt) => 
    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
  );
}

/**
 * Format status for display
 */
export function formatStatus(status: string): string {
  return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
}

/**
 * Format priority for display
 */
export function formatPriority(priority: string): string {
  return capitalizeWords(priority.toLowerCase());
}

/**
 * Format category for display
 */
export function formatCategory(category: string): string {
  return capitalizeWords(category.toLowerCase());
}

/**
 * Get initials from name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .join('')
    .substring(0, 2);
}

/**
 * Generate a consistent color for a user based on their name
 */
export function getUserColor(name: string): string {
  const colors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
    '#8b5cf6', '#06b6d4', '#84cc16', '#f97316'
  ];
  
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
}

/**
 * Generate a consistent avatar color for a user based on their first and last name
 */
export function getUserAvatarColor(firstName: string, lastName: string): string {
  return getUserColor(`${firstName} ${lastName}`);
}

/**
 * Format file size in bytes to human readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
