import { z } from 'zod';

// Priority enum for ticket creation
export const TicketPriority = z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']);

// File validation schema
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_FILE_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];

export const fileSchema = z
  .instanceof(File)
  .refine((file) => file.size <= MAX_FILE_SIZE, {
    message: 'File size must be less than 10MB',
  })
  .refine((file) => ACCEPTED_FILE_TYPES.includes(file.type), {
    message: 'Only PDF, PNG, and JPG files are allowed',
  });

// New ticket form validation schema
export const newTicketSchema = z.object({
  title: z
    .string()
    .min(6, 'Title must be at least 6 characters')
    .max(160, 'Title must be less than 160 characters')
    .trim(),
  
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .trim(),
  
  categoryId: z
    .number()
    .min(1, 'Please select a category'),
  
  priority: TicketPriority.default('MEDIUM'),
  
  dueDate: z
    .string()
    .optional()
    .refine((date) => {
      if (!date) return true;
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return selectedDate >= today;
    }, {
      message: 'Due date cannot be in the past',
    }),
  
  attachments: z
    .array(fileSchema)
    .max(5, 'Maximum 5 files allowed')
    .optional()
    .default([]),
});

export type NewTicketFormData = z.infer<typeof newTicketSchema>;

// Category type for API response
export interface Category {
  id: number;
  name: string;
}

// Draft data for localStorage
export interface TicketDraft {
  title: string;
  description: string;
  categoryId: number | null;
  priority: string;
  dueDate: string;
  lastSaved: string;
}

// Validation helpers
export const validateFileSize = (file: File): boolean => {
  return file.size <= MAX_FILE_SIZE;
};

export const validateFileType = (file: File): boolean => {
  return ACCEPTED_FILE_TYPES.includes(file.type);
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getFileIcon = (fileType: string): string => {
  if (fileType === 'application/pdf') return '📄';
  if (fileType.startsWith('image/')) return '🖼️';
  return '📎';
};
