package com.helpdesk.backend.payload.response;

import lombok.Data;

import java.util.Map;

@Data
public class DashboardStatsResponse {
    private Long totalTickets;
    private Long openTickets;
    private Long inProgressTickets;
    private Long resolvedTickets;
    private Long closedTickets;
    private Double averageResolutionTimeInDays;
    private Map<String, Long> ticketsByStatus;
    private Map<String, Long> ticketsByPriority;
    private Map<String, Long> ticketsByCategory;
    private Map<String, Long> ticketsCreatedByMonth;
    private Map<String, Long> ticketsResolvedByMonth;
}
