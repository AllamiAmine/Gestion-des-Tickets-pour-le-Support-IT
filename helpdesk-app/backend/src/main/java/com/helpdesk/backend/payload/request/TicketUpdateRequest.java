package com.helpdesk.backend.payload.request;

import com.helpdesk.backend.model.TicketCategory;
import com.helpdesk.backend.model.TicketPriority;
import com.helpdesk.backend.model.TicketStatus;
import lombok.Data;

@Data
public class TicketUpdateRequest {
    private String title;
    private String description;
    private TicketStatus status;
    private TicketPriority priority;
    private TicketCategory category;
    private Long assignedToId;
}
