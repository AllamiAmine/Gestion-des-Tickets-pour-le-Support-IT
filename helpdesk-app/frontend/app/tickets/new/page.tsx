'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
  Box,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CircularProgress,
  Chip,
  IconButton,
  Tooltip,
  FormHelperText,
  Divider
} from '@mui/material';
import {
  CheckCircleOutline,
  CloudUpload,
  PriorityHigh,
  Category as CategoryIcon,
  Title,
  Description,
  Close as CloseIcon,
  AddCircleOutline,
  AttachFile,
  LightbulbOutlined as LightbulbOutline,
  ErrorOutline
} from '@mui/icons-material';
import { ticketsApi, metaApi, ticketDetailsApi } from '@/lib/api';
import styles from './newTicket.module.css';

interface Category {
  id: number;
  name: string;
}

interface FileWithPreview extends File {
  preview?: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

const validationSchema = yup.object({
  title: yup.string()
    .required('Title is required')
    .min(5, 'Title should be at least 5 characters')
    .max(100, 'Title should not exceed 100 characters'),
  description: yup.string()
    .required('Description is required')
    .min(20, 'Description should be at least 20 characters'),
  priority: yup.string().required('Priority is required'),
  category: yup.string().required('Category is required'),
});

const NewTicketPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  // Load categories on component mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await metaApi.getCategories();
        setCategories(response.data);
      } catch (error) {
        console.error('Failed to load categories:', error);
        setError('Failed to load categories');
      }
    };

    loadCategories();
  }, []);

  // Clean up file previews when component unmounts
  useEffect(() => {
    return () => {
      files.forEach(file => {
        if (file.preview) URL.revokeObjectURL(file.preview);
      });
    };
  }, [files]);

  const formik = useFormik({
    initialValues: {
      title: '',
      description: '',
      priority: 'MEDIUM',
      category: '',
    },
    validationSchema,
    validateOnBlur: true,
    validateOnChange: false,
    onSubmit: async (values) => {
      setLoading(true);
      setError(null);
      
      try {
        const ticketData = {
          ...values,
          title: values.title.trim(),
          description: values.description.trim(),
        };

        const response = await ticketsApi.createTicket(ticketData);
        const ticketId = response.data.id;
        
        // If we have files, upload them
        if (files.length > 0) {
          for (const file of files) {
            const formData = new FormData();
            formData.append('file', file);
            await ticketDetailsApi.uploadAttachment(ticketId, formData);
          }
        }
        
        setSuccess(true);
        
        // Show success message briefly, then redirect directly to tickets list with refresh parameter
        setTimeout(() => {
          router.push(`/tickets?refresh=${Date.now()}`);
        }, 1500);

      } catch (error: any) {
        console.error('Failed to create ticket:', error);
        
        let errorMessage = 'Failed to create ticket';
        if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    },
  });

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    const newFiles = Array.from(selectedFiles);
    
    // Validate file size and type
    for (const file of newFiles) {
      if (file.size > MAX_FILE_SIZE) {
        setFileError(`File ${file.name} is too large. Maximum size is 5MB`);
        return;
      }
      
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        setFileError(`File ${file.name} has unsupported format`);
        return;
      }
    }
    
    // Add preview URLs for images
    const filesWithPreviews = newFiles.map(file => {
      const fileWithPreview = file as FileWithPreview;
      if (file.type.startsWith('image/')) {
        fileWithPreview.preview = URL.createObjectURL(file);
      }
      return fileWithPreview;
    });
    
    setFiles(prev => [...prev, ...filesWithPreviews]);
    // Reset input value so same file can be selected again
    event.target.value = '';
  }, []);

  const handleRemoveFile = useCallback((index: number) => {
    setFiles(prev => {
      const updatedFiles = [...prev];
      const file = updatedFiles[index];
      if (file.preview) URL.revokeObjectURL(file.preview);
      updatedFiles.splice(index, 1);
      return updatedFiles;
    });
  }, []);

  const handleCancel = () => {
    router.push('/tickets');
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return '#ef4444';
      case 'MEDIUM': return '#f59e0b';
      case 'LOW': return '#10b981';
      default: return '#6b7280';
    }
  };

  if (success) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.formCard}>
          <div className={styles.successContainer}>
            <CheckCircleOutline className={styles.successIcon} fontSize="large" />
            <Typography className={styles.successTitle}>
              Ticket Created Successfully!
            </Typography>
            <Typography className={styles.successMessage}>
              Your ticket has been created and assigned to our support team. Redirecting to tickets list...
            </Typography>
            <CircularProgress className={styles.loadingSpinner} size={32} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.pageHeader}>
        <Typography className={styles.pageTitle} variant="h4" component="h1">
          Create New Support Ticket
        </Typography>
        <Typography className={styles.pageDescription}>
          Submit a new support request with detailed information to help our team resolve your issue quickly and efficiently.
        </Typography>
      </div>

      {error && (
        <div className={styles.errorAlert}>
          <ErrorOutline />
          <div>{error}</div>
        </div>
      )}

      <div className={styles.formCard}>
        <div className={styles.formHeader}>
          <Typography className={styles.formHeaderTitle}>
            <AddCircleOutline /> New Ticket Details
          </Typography>
        </div>
        
        <div className={styles.formContent}>
          <form onSubmit={formik.handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.fullWidthField}>
                <FormControl fullWidth error={Boolean(formik.touched.title && formik.errors.title)}>
                  <TextField
                    fullWidth
                    name="title"
                    label="Ticket Title"
                    placeholder="Brief description of your issue"
                    value={formik.values.title}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={Boolean(formik.touched.title && formik.errors.title)}
                    disabled={loading}
                    InputProps={{
                      startAdornment: <Title sx={{ mr: 1, color: 'action.active' }} />
                    }}
                  />
                  {formik.touched.title && formik.errors.title && (
                    <FormHelperText error>{formik.errors.title}</FormHelperText>
                  )}
                </FormControl>
              </div>
              
              <div className={styles.fieldRow}>
                <FormControl fullWidth error={Boolean(formik.touched.priority && formik.errors.priority)}>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    name="priority"
                    value={formik.values.priority}
                    label="Priority"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    disabled={loading}
                    startAdornment={<PriorityHigh sx={{ mr: 1, color: getPriorityColor(formik.values.priority) }} />}
                  >
                    <MenuItem value="LOW">Low - Not urgent</MenuItem>
                    <MenuItem value="MEDIUM">Medium - Standard issue</MenuItem>
                    <MenuItem value="HIGH">High - Urgent problem</MenuItem>
                  </Select>
                  {formik.touched.priority && formik.errors.priority && (
                    <FormHelperText error>{formik.errors.priority}</FormHelperText>
                  )}
                </FormControl>

                <FormControl fullWidth error={Boolean(formik.touched.category && formik.errors.category)}>
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="category"
                    value={formik.values.category}
                    label="Category"
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    disabled={loading}
                    startAdornment={<CategoryIcon sx={{ mr: 1, color: 'action.active' }} />}
                  >
                    <MenuItem value="">
                      <em>Select a category</em>
                    </MenuItem>
                    <MenuItem value="ACCESS_REQUEST">Access Request</MenuItem>
                    <MenuItem value="EMAIL_ISSUE">Email Issue</MenuItem>
                    <MenuItem value="HARDWARE">Hardware</MenuItem>
                    <MenuItem value="NETWORK">Network</MenuItem>
                    <MenuItem value="OTHER">Other</MenuItem>
                    <MenuItem value="PHONE_SYSTEM">Phone System</MenuItem>
                    <MenuItem value="PRINTER_ISSUE">Printer Issue</MenuItem>
                    <MenuItem value="SECURITY">Security</MenuItem>
                    <MenuItem value="SOFTWARE">Software</MenuItem>
                  </Select>
                  {formik.touched.category && formik.errors.category && (
                    <FormHelperText error>{formik.errors.category}</FormHelperText>
                  )}
                </FormControl>
              </div>

              <div className={styles.fullWidthField}>
                <FormControl fullWidth error={Boolean(formik.touched.description && formik.errors.description)}>
                  <TextField
                    fullWidth
                    multiline
                    rows={6}
                    name="description"
                    label="Detailed Description"
                    placeholder="Please describe your issue in detail. Include steps to reproduce, error messages, and any other relevant information."
                    value={formik.values.description}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={Boolean(formik.touched.description && formik.errors.description)}
                    disabled={loading}
                    InputProps={{
                      startAdornment: <Description sx={{ mr: 1, mt: 1, color: 'action.active', alignSelf: 'flex-start' }} />
                    }}
                    className={styles.textArea}
                  />
                  {formik.touched.description && formik.errors.description && (
                    <FormHelperText error>{formik.errors.description}</FormHelperText>
                  )}
                </FormControl>
              </div>

              <div className={styles.fullWidthField}>
                <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachFile sx={{ mr: 1 }} /> Attachments
                </Typography>
                
                <div className={styles.fileDropzone}>
                  <input
                    accept="image/*,.pdf,.doc,.docx,.txt"
                    id="file-upload"
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                    disabled={loading}
                  />
                  <label htmlFor="file-upload">
                    <Button
                      component="span"
                      startIcon={<CloudUpload />}
                      variant="outlined"
                      disabled={loading}
                    >
                      Upload Files
                    </Button>
                  </label>
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    Upload screenshots or documents (Max 5MB per file)
                  </Typography>
                  {fileError && (
                    <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                      {fileError}
                    </Typography>
                  )}
                </div>

                {files.length > 0 && (
                  <div className={styles.fileList}>
                    {files.map((file, index) => (
                      <div key={index} className={styles.fileItem}>
                        <div className={styles.fileInfo}>
                          <AttachFile fontSize="small" />
                          <div>
                            <div className={styles.fileName}>{file.name}</div>
                            <div className={styles.fileSize}>{formatFileSize(file.size)}</div>
                          </div>
                        </div>
                        <Tooltip title="Remove file">
                          <IconButton 
                            size="small" 
                            onClick={() => handleRemoveFile(index)}
                            className={styles.removeFile}
                            disabled={loading}
                          >
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.buttonGroup}>
                <Button
                  variant="outlined"
                  onClick={handleCancel}
                  disabled={loading}
                  className={`${styles.button} ${styles.secondaryButton}`}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  className={`${styles.button} ${styles.primaryButton}`}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
                >
                  {loading ? 'Creating...' : 'Create Ticket'}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Tips Section */}
      <div className={`${styles.formCard} ${styles.tipCard}`} style={{ marginTop: '1.5rem' }}>
        <Typography className={styles.tipTitle} variant="h6">
          <LightbulbOutline /> Tips for Better Support
        </Typography>
        <ul className={styles.tipList}>
          <li>Use a clear, descriptive title that summarizes the issue</li>
          <li>Include step-by-step instructions to reproduce the issue</li>
          <li>Attach screenshots or screen recordings when applicable</li>
          <li>Mention any error messages you received (exact text is helpful)</li>
          <li>Specify your operating system, browser, and application version</li>
          <li>Set the priority level according to business impact</li>
        </ul>
      </div>
    </div>
  );
};

export default NewTicketPage;
