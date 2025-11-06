export interface User {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'USER' | 'TECHNICIAN' | 'ADMIN';
  createdAt?: string;
  updatedAt?: string;
}

export enum TicketStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED'
}

export enum TicketPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum TicketCategory {
  HARDWARE = 'HARDWARE',
  SOFTWARE = 'SOFTWARE',
  NETWORK = 'NETWORK',
  ACCESS = 'ACCESS',
  EMAIL = 'EMAIL',
  PRINTER = 'PRINTER',
  OTHER = 'OTHER'
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  createdBy: User;
  assignedTo?: User;
}

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  updatedAt: string;
  isInternal: boolean;
  user: {
    id: number;
    username: string;
    firstName: string;
    lastName: string;
  };
}

export interface TicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
}

export interface TicketUpdateRequest {
  title?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  assignedToId?: number;
}

export interface CommentRequest {
  content: string;
  isInternal: boolean;
}

export interface DashboardStats {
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

// Extended Ticket interface for list view with SLA and requester info
export interface TicketListItem {
  id: number;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  requester: {
    id: number;
    name: string;
  };
  assignee?: {
    id: number;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
  slaDueAt?: string;
}

// Paginated response wrapper
export interface PaginatedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

// Tickets list response
export interface TicketsResponse extends PaginatedResponse<TicketListItem> {}

// Filter interfaces
export interface TicketFilters {
  search?: string;
  status?: TicketStatus[];
  priority?: TicketPriority[];
  category?: TicketCategory;
  assigneeId?: number;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
  sort?: string;
}

// Category option for dropdowns
export interface CategoryOption {
  value: TicketCategory;
  label: string;
}

// User option for assignee dropdown
export interface UserOption {
  id: number;
  name: string;
  role: string;
}

// Sort options
export interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
  label: string;
}

// Extended types for ticket details page
export interface TicketAttachment {
  id: number;
  filename: string;
  originalName: string;
  contentType: string;
  size: number;
  uploadedAt: string;
  uploadedBy: User;
}

export interface TicketActivity {
  id: number;
  type: 'STATUS_CHANGE' | 'ASSIGNMENT' | 'COMMENT' | 'PRIORITY_CHANGE' | 'CATEGORY_CHANGE' | 'CREATED';
  description: string;
  timestamp: string;
  actor: User;
  oldValue?: string;
  newValue?: string;
  comment?: Comment;
}

export interface TicketSLA {
  id: number;
  targetResponseTime: number; // minutes
  targetResolutionTime: number; // minutes
  responseTime?: number; // actual response time in minutes
  resolutionTime?: number; // actual resolution time in minutes
  breachedAt?: string;
  status: 'SAFE' | 'WARNING' | 'BREACHED';
}

export interface TicketAuditEntry {
  id: number;
  action: string;
  actor: User;
  timestamp: string;
  fieldName?: string;
  oldValue?: string;
  newValue?: string;
  ipAddress?: string;
  userAgent?: string;
}

// Full ticket details with all related data
export interface TicketDetails extends Ticket {
  attachments: TicketAttachment[];
  comments: Comment[];
  activities: TicketActivity[];
  sla: TicketSLA;
  auditTrail: TicketAuditEntry[];
  tags: string[];
}

// Comment visibility enum
export enum CommentVisibility {
  PUBLIC = 'PUBLIC',
  INTERNAL = 'INTERNAL'
}

// Extended comment request with attachments
export interface CommentCreateRequest {
  content: string;
  visibility: CommentVisibility;
  attachments?: File[];
}

// Status update request
export interface StatusUpdateRequest {
  status: TicketStatus;
  comment?: string;
  visibility?: CommentVisibility;
}

// Assignment request
export interface AssignmentRequest {
  assigneeId: number;
  comment?: string;
}
