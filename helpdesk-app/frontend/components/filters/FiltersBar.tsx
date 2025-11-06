'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { TicketStatus, TicketPriority, TicketCategory, CategoryOption, UserOption } from '@/lib/types';
import { formatInputDate } from '@/lib/format';
import styles from './filtersBar.module.css';

interface FiltersBarProps {
  categories: CategoryOption[];
  assignees: UserOption[];
  userRole: 'USER' | 'TECHNICIAN' | 'ADMIN';
  onFiltersChange?: (filters: any) => void;
}

export default function FiltersBar({ categories, assignees, userRole, onFiltersChange }: FiltersBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    status: [] as TicketStatus[],
    priority: [] as TicketPriority[],
    category: '' as TicketCategory | '',
    assigneeId: '',
    from: '',
    to: ''
  });

  // Load filters from URL on mount
  useEffect(() => {
    const urlFilters = {
      search: searchParams.get('search') || '',
      status: searchParams.getAll('status') as TicketStatus[],
      priority: searchParams.getAll('priority') as TicketPriority[],
      category: (searchParams.get('category') as TicketCategory) || '',
      assigneeId: searchParams.get('assigneeId') || '',
      from: searchParams.get('from') || '',
      to: searchParams.get('to') || ''
    };
    
    setFilters(urlFilters);
    
    // Auto-expand if filters are applied
    const hasFilters = Object.values(urlFilters).some(value => 
      Array.isArray(value) ? value.length > 0 : value !== ''
    );
    setIsExpanded(hasFilters);
  }, [searchParams]);

  const updateURL = useCallback((newFilters: typeof filters) => {
    const params = new URLSearchParams();
    
    // Add non-empty filters to URL
    Object.entries(newFilters).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach(v => v && params.append(key, v));
      } else if (value) {
        params.append(key, value);
      }
    });
    
    // Reset to first page when filters change
    params.set('page', '0');
    
    router.push(`?${params.toString()}`);
  }, [router]);

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    if (onFiltersChange) {
      onFiltersChange(newFilters);
    }
  };

  const handleMultiSelectChange = (key: 'status' | 'priority', value: string, checked: boolean) => {
    const currentValues = filters[key];
    const newValues = checked 
      ? [...currentValues, value as any]
      : currentValues.filter(v => v !== value);
    
    handleFilterChange(key, newValues);
  };

  const applyFilters = () => {
    updateURL(filters);
  };

  const clearAllFilters = () => {
    const clearedFilters = {
      search: '',
      status: [] as TicketStatus[],
      priority: [] as TicketPriority[],
      category: '' as TicketCategory | '',
      assigneeId: '',
      from: '',
      to: ''
    };
    
    setFilters(clearedFilters);
    updateURL(clearedFilters);
  };

  const getActiveFiltersCount = () => {
    return Object.values(filters).reduce((count, value) => {
      if (Array.isArray(value)) {
        return count + value.length;
      }
      return count + (value ? 1 : 0);
    }, 0);
  };

  const statusOptions = [
    { value: TicketStatus.OPEN, label: 'Open' },
    { value: TicketStatus.IN_PROGRESS, label: 'In Progress' },
    { value: TicketStatus.ON_HOLD, label: 'On Hold' },
    { value: TicketStatus.RESOLVED, label: 'Resolved' },
    { value: TicketStatus.CLOSED, label: 'Closed' }
  ];

  const priorityOptions = [
    { value: TicketPriority.LOW, label: 'Low' },
    { value: TicketPriority.MEDIUM, label: 'Medium' },
    { value: TicketPriority.HIGH, label: 'High' },
    { value: TicketPriority.CRITICAL, label: 'Critical' }
  ];

  return (
    <div className={`${styles.filtersBar} ${isExpanded ? styles.expanded : ''}`}>
      <div className={styles.searchRow}>
        <div className={styles.searchContainer}>
          <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search tickets..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className={styles.searchInput}
          />
        </div>
        
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={styles.toggleButton}
          aria-expanded={isExpanded}
          aria-label="Toggle filters"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={styles.filterIcon}>
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filters
          {getActiveFiltersCount() > 0 && (
            <span className={styles.filterCount}>{getActiveFiltersCount()}</span>
          )}
          <svg 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            className={`${styles.chevron} ${isExpanded ? styles.rotated : ''}`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {isExpanded && (
        <div className={styles.filtersContent}>
          <div className={styles.filtersGrid}>
            {/* Status Filter */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Status</label>
              <div className={styles.checkboxGroup}>
                {statusOptions.map(option => (
                  <label key={option.value} className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={filters.status.includes(option.value)}
                      onChange={(e) => handleMultiSelectChange('status', option.value, e.target.checked)}
                      className={styles.checkbox}
                    />
                    <span className={styles.checkboxText}>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Priority Filter */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Priority</label>
              <div className={styles.checkboxGroup}>
                {priorityOptions.map(option => (
                  <label key={option.value} className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={filters.priority.includes(option.value)}
                      onChange={(e) => handleMultiSelectChange('priority', option.value, e.target.checked)}
                      className={styles.checkbox}
                    />
                    <span className={styles.checkboxText}>{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Category Filter */}
            <div className={styles.filterGroup}>
              <label htmlFor="category" className={styles.filterLabel}>Category</label>
              <select
                id="category"
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className={styles.select}
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Assignee Filter - Hidden for regular users */}
            {userRole !== 'USER' && (
              <div className={styles.filterGroup}>
                <label htmlFor="assignee" className={styles.filterLabel}>Assignee</label>
                <select
                  id="assignee"
                  value={filters.assigneeId}
                  onChange={(e) => handleFilterChange('assigneeId', e.target.value)}
                  className={styles.select}
                >
                  <option value="">All Assignees</option>
                  <option value="unassigned">Unassigned</option>
                  {assignees.map(assignee => (
                    <option key={assignee.id} value={assignee.id.toString()}>
                      {assignee.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Date Range Filters */}
            <div className={styles.filterGroup}>
              <label htmlFor="fromDate" className={styles.filterLabel}>Created From</label>
              <input
                type="date"
                id="fromDate"
                value={filters.from}
                onChange={(e) => handleFilterChange('from', e.target.value)}
                className={styles.dateInput}
              />
            </div>

            <div className={styles.filterGroup}>
              <label htmlFor="toDate" className={styles.filterLabel}>Created To</label>
              <input
                type="date"
                id="toDate"
                value={filters.to}
                onChange={(e) => handleFilterChange('to', e.target.value)}
                className={styles.dateInput}
              />
            </div>
          </div>

          <div className={styles.filterActions}>
            <button
              onClick={clearAllFilters}
              className={`${styles.actionButton} ${styles.clearButton}`}
            >
              Clear All
            </button>
            <button
              onClick={applyFilters}
              className={`${styles.actionButton} ${styles.applyButton}`}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
