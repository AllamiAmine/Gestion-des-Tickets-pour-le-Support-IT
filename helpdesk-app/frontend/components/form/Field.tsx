'use client';

import React, { ReactNode, forwardRef } from 'react';
import styles from './field.module.css';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

const Field = forwardRef<HTMLDivElement, FieldProps>(({
  label,
  hint,
  error,
  required = false,
  children,
  className = ''
}, ref) => {
  const fieldId = `field-${Math.random().toString(36).substr(2, 9)}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <div 
      ref={ref}
      className={`${styles.field} ${error ? styles.hasError : ''} ${className}`}
    >
      <label 
        htmlFor={fieldId}
        className={styles.label}
      >
        {label}
        {required && (
          <span className={styles.required} aria-label="required">
            *
          </span>
        )}
      </label>

      {hint && (
        <div 
          id={hintId}
          className={styles.hint}
        >
          {hint}
        </div>
      )}

      <div className={styles.inputWrapper}>
        {/* Safely enhance child inputs with accessibility/id props */}
        {(() => {
          const enhance = (el: React.ReactElement) =>
            React.cloneElement(el, {
              id: fieldId,
              className: `${styles.input} ${(el.props?.className || '')}`,
              'aria-invalid': error ? 'true' : 'false',
              'aria-describedby': [hintId, errorId].filter(Boolean).join(' ') || undefined,
            });

          // Single valid element
          if (React.isValidElement(children)) {
            return enhance(children);
          }

          // Array of children: enhance only valid elements
          if (Array.isArray(children)) {
            return children.map((child, idx) =>
              React.isValidElement(child) ? enhance(child) : <React.Fragment key={idx}>{child}</React.Fragment>
            );
          }

          // Non-element (string, null, etc.): render as-is
          return children as React.ReactNode;
        })()}
      </div>

      {error && (
        <div 
          id={errorId}
          className={styles.error}
          role="alert"
          aria-live="polite"
        >
          <span className={styles.errorIcon} aria-hidden="true">⚠️</span>
          <span className={styles.errorText}>{error}</span>
        </div>
      )}
    </div>
  );
});

Field.displayName = 'Field';

export default Field;
