'use client';

import { useState, useEffect, useRef } from 'react';
import { User } from '@/lib/types';
import { metaApi } from '@/lib/api';
import { getUserAvatarColor } from '@/lib/format';
import styles from './assigneeSelect.module.css';

interface AssigneeSelectProps {
  value?: User | null;
  onChange: (user: User | null) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export default function AssigneeSelect({
  value,
  onChange,
  disabled = false,
  placeholder = "Search technicians...",
  className = ''
}: AssigneeSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Fetch technicians
  const fetchTechnicians = async (search = '') => {
    try {
      setLoading(true);
      setError(null);
      const response = await metaApi.getTechnicians();
      let users = response.data;
      
      if (search) {
        users = users.filter((user: User) => 
          user.firstName.toLowerCase().includes(search.toLowerCase()) ||
          user.lastName.toLowerCase().includes(search.toLowerCase()) ||
          user.email.toLowerCase().includes(search.toLowerCase())
        );
      }
      
      setTechnicians(users);
    } catch (err: any) {
      setError('Failed to load technicians');
      setTechnicians([]);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(() => {
      if (isOpen) {
        fetchTechnicians(searchTerm);
      }
    }, 250);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [searchTerm, isOpen]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleSelect = (user: User) => {
    onChange(user);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = () => {
    onChange(null);
    setSearchTerm('');
  };

  const handleInputFocus = () => {
    setIsOpen(true);
    if (technicians.length === 0) {
      fetchTechnicians();
    }
  };

  const displayValue = value ? `${value.firstName} ${value.lastName}` : '';

  return (
    <div 
      ref={containerRef}
      className={`${styles.container} ${className}`}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.inputContainer}>
        <input
          ref={inputRef}
          type="text"
          value={isOpen ? searchTerm : displayValue}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          disabled={disabled}
          className={styles.input}
          aria-label="Select assignee"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          role="combobox"
        />
        
        {value && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className={styles.clearButton}
            aria-label="Clear selection"
          >
            ×
          </button>
        )}
        
        <div className={styles.dropdownIcon}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>

      {isOpen && (
        <div className={styles.dropdown} role="listbox">
          {loading && (
            <div className={styles.loadingItem}>
              <div className={styles.spinner}></div>
              <span>Loading technicians...</span>
            </div>
          )}
          
          {error && (
            <div className={styles.errorItem}>
              <span>⚠️ {error}</span>
            </div>
          )}
          
          {!loading && !error && technicians.length === 0 && (
            <div className={styles.emptyItem}>
              <span>No technicians found</span>
            </div>
          )}
          
          {!loading && !error && technicians.map((user) => (
            <button
              key={user.id}
              type="button"
              onClick={() => handleSelect(user)}
              className={styles.option}
              role="option"
              aria-selected={value?.id === user.id}
            >
              <div 
                className={styles.avatar}
                style={{ backgroundColor: getUserAvatarColor(user.firstName, user.lastName) }}
              >
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <div className={styles.userInfo}>
                <div className={styles.userName}>
                  {user.firstName} {user.lastName}
                </div>
                <div className={styles.userEmail}>
                  {user.email}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
