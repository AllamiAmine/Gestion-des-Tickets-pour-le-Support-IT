package com.helpdesk.backend.model;

/**
 * Enum representing the status of a ticket
 */
public enum TicketStatus {
    OPEN,           // Newly created ticket
    IN_PROGRESS,    // Ticket is being worked on
    ON_HOLD,        // Ticket is temporarily paused
    RESOLVED,       // Ticket has been resolved
    CLOSED          // Ticket is closed
}
