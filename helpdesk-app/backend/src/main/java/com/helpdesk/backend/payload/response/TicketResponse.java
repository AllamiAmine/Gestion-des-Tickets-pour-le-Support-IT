package com.helpdesk.backend.payload.response;

import com.helpdesk.backend.model.Ticket;
import com.helpdesk.backend.model.TicketCategory;
import com.helpdesk.backend.model.TicketPriority;
import com.helpdesk.backend.model.TicketStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TicketResponse {
    private Long id;
    private String title;
    private String description;
    private TicketStatus status;
    private TicketPriority priority;
    private TicketCategory category;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;
    private UserSummary createdBy;
    private UserSummary assignedTo;
    
    @Data
    public static class UserSummary {
        private Long id;
        private String username;
        private String firstName;
        private String lastName;
        
        public UserSummary(Long id, String username, String firstName, String lastName) {
            this.id = id;
            this.username = username;
            this.firstName = firstName;
            this.lastName = lastName;
        }
    }
    
    public static TicketResponse fromTicket(Ticket ticket) {
        TicketResponse response = new TicketResponse();
        response.setId(ticket.getId());
        response.setTitle(ticket.getTitle());
        response.setDescription(ticket.getDescription());
        response.setStatus(ticket.getStatus());
        response.setPriority(ticket.getPriority());
        response.setCategory(ticket.getCategory());
        response.setCreatedAt(ticket.getCreatedAt());
        response.setUpdatedAt(ticket.getUpdatedAt());
        response.setResolvedAt(ticket.getResolvedAt());
        
        if (ticket.getCreatedBy() != null) {
            response.setCreatedBy(new UserSummary(
                ticket.getCreatedBy().getId(),
                ticket.getCreatedBy().getUsername(),
                ticket.getCreatedBy().getFirstName(),
                ticket.getCreatedBy().getLastName()
            ));
        }
        
        if (ticket.getAssignedTo() != null) {
            response.setAssignedTo(new UserSummary(
                ticket.getAssignedTo().getId(),
                ticket.getAssignedTo().getUsername(),
                ticket.getAssignedTo().getFirstName(),
                ticket.getAssignedTo().getLastName()
            ));
        }
        
        return response;
    }
}
