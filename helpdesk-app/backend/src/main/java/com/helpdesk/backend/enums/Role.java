package com.helpdesk.backend.enums;

/**
 * Enum representing user roles in the system
 */
public enum Role {
    USER,       // Regular user who can create and view their own tickets
    TECHNICIAN, // IT staff who can manage and resolve tickets
    ADMIN       // Administrator with full system access
}
