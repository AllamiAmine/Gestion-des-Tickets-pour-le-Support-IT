package com.helpdesk.backend.controller;

import com.helpdesk.backend.model.*;
import com.helpdesk.backend.payload.response.DashboardStatsResponse;
import com.helpdesk.backend.repository.TicketRepository;
import com.helpdesk.backend.repository.UserRepository;
import com.helpdesk.backend.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<?> getDashboardStats() {
        DashboardStatsResponse stats = new DashboardStatsResponse();
        
        // Count total tickets
        stats.setTotalTickets(ticketRepository.count());
        
        // Count tickets by status
        stats.setOpenTickets(ticketRepository.countByStatus(TicketStatus.OPEN));
        stats.setInProgressTickets(ticketRepository.countByStatus(TicketStatus.IN_PROGRESS));
        stats.setResolvedTickets(ticketRepository.countByStatus(TicketStatus.RESOLVED));
        stats.setClosedTickets(ticketRepository.countByStatus(TicketStatus.CLOSED));
        
        // Get average resolution time
        stats.setAverageResolutionTimeInDays(ticketRepository.getAverageResolutionTimeInDays());
        
        // Get tickets by status (convert enum to string)
        Map<String, Long> ticketsByStatus = Arrays.stream(TicketStatus.values())
                .collect(Collectors.toMap(
                        status -> status.name(),
                        status -> ticketRepository.countByStatus(status)
                ));
        stats.setTicketsByStatus(ticketsByStatus);
        
        // Get tickets by priority (convert enum to string)
        Map<String, Long> ticketsByPriority = new HashMap<>();
        for (TicketPriority priority : TicketPriority.values()) {
            long count = ticketRepository.findByPriority(priority).size();
            ticketsByPriority.put(priority.name(), count);
        }
        stats.setTicketsByPriority(ticketsByPriority);
        
        // Get tickets by category (convert enum to string)
        Map<String, Long> ticketsByCategory = new HashMap<>();
        for (TicketCategory category : TicketCategory.values()) {
            long count = ticketRepository.findByCategory(category).size();
            ticketsByCategory.put(category.name(), count);
        }
        stats.setTicketsByCategory(ticketsByCategory);
        
        // Get tickets created by month (last 6 months)
        Map<String, Long> ticketsCreatedByMonth = new HashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");
        
        for (int i = 5; i >= 0; i--) {
            LocalDateTime startOfMonth = LocalDateTime.now().minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime endOfMonth;
            
            if (i == 0) {
                endOfMonth = LocalDateTime.now();
            } else {
                endOfMonth = startOfMonth.plusMonths(1).minusSeconds(1);
            }
            
            String monthKey = startOfMonth.format(formatter);
            Long count = ticketRepository.countTicketsCreatedBetween(startOfMonth, endOfMonth);
            ticketsCreatedByMonth.put(monthKey, count);
        }
        stats.setTicketsCreatedByMonth(ticketsCreatedByMonth);
        
        // Get tickets resolved by month (last 6 months)
        Map<String, Long> ticketsResolvedByMonth = new HashMap<>();
        
        for (int i = 5; i >= 0; i--) {
            LocalDateTime startOfMonth = LocalDateTime.now().minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime endOfMonth;
            
            if (i == 0) {
                endOfMonth = LocalDateTime.now();
            } else {
                endOfMonth = startOfMonth.plusMonths(1).minusSeconds(1);
            }
            
            String monthKey = startOfMonth.format(formatter);
            // This is a simplified approach - in a real system you'd need a more complex query
            // to count tickets resolved within a specific time period
            Long count = ticketRepository.findAll().stream()
                    .filter(ticket -> ticket.getResolvedAt() != null && 
                            ticket.getResolvedAt().isAfter(startOfMonth) && 
                            ticket.getResolvedAt().isBefore(endOfMonth))
                    .count();
            ticketsResolvedByMonth.put(monthKey, count);
        }
        stats.setTicketsResolvedByMonth(ticketsResolvedByMonth);
        
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/user-stats")
    public ResponseEntity<?> getUserDashboardStats() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        
        DashboardStatsResponse stats = new DashboardStatsResponse();
        
        // Get user's tickets only
        var userTickets = ticketRepository.findByCreatedBy(currentUser);
        
        stats.setTotalTickets((long) userTickets.size());
        stats.setOpenTickets(userTickets.stream().filter(t -> t.getStatus() == TicketStatus.OPEN).count());
        stats.setInProgressTickets(userTickets.stream().filter(t -> t.getStatus() == TicketStatus.IN_PROGRESS).count());
        stats.setResolvedTickets(userTickets.stream().filter(t -> t.getStatus() == TicketStatus.RESOLVED).count());
        stats.setClosedTickets(userTickets.stream().filter(t -> t.getStatus() == TicketStatus.CLOSED).count());
        
        // Get user's tickets by status (convert enum to string)
        Map<String, Long> ticketsByStatus = Arrays.stream(TicketStatus.values())
                .collect(Collectors.toMap(
                        status -> status.name(),
                        status -> userTickets.stream().filter(t -> t.getStatus() == status).count()
                ));
        stats.setTicketsByStatus(ticketsByStatus);
        
        // Get user's tickets by priority (convert enum to string)
        Map<String, Long> ticketsByPriority = new HashMap<>();
        for (TicketPriority priority : TicketPriority.values()) {
            long count = userTickets.stream().filter(t -> t.getPriority() == priority).count();
            ticketsByPriority.put(priority.name(), count);
        }
        stats.setTicketsByPriority(ticketsByPriority);
        
        // Get user's tickets by category (convert enum to string)
        Map<String, Long> ticketsByCategory = new HashMap<>();
        for (TicketCategory category : TicketCategory.values()) {
            long count = userTickets.stream().filter(t -> t.getCategory() == category).count();
            ticketsByCategory.put(category.name(), count);
        }
        stats.setTicketsByCategory(ticketsByCategory);
        
        // Get user's tickets created by month (last 6 months)
        Map<String, Long> ticketsCreatedByMonth = new HashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");
        
        for (int i = 5; i >= 0; i--) {
            LocalDateTime startOfMonth = LocalDateTime.now().minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime endOfMonth;
            
            if (i == 0) {
                endOfMonth = LocalDateTime.now();
            } else {
                endOfMonth = startOfMonth.plusMonths(1).minusSeconds(1);
            }
            
            String monthKey = startOfMonth.format(formatter);
            Long count = userTickets.stream()
                    .filter(ticket -> ticket.getCreatedAt().isAfter(startOfMonth) && 
                                    ticket.getCreatedAt().isBefore(endOfMonth))
                    .count();
            ticketsCreatedByMonth.put(monthKey, count);
        }
        stats.setTicketsCreatedByMonth(ticketsCreatedByMonth);
        
        // Get user's tickets resolved by month (last 6 months)
        Map<String, Long> ticketsResolvedByMonth = new HashMap<>();
        
        for (int i = 5; i >= 0; i--) {
            LocalDateTime startOfMonth = LocalDateTime.now().minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            LocalDateTime endOfMonth;
            
            if (i == 0) {
                endOfMonth = LocalDateTime.now();
            } else {
                endOfMonth = startOfMonth.plusMonths(1).minusSeconds(1);
            }
            
            String monthKey = startOfMonth.format(formatter);
            Long count = userTickets.stream()
                    .filter(ticket -> ticket.getResolvedAt() != null && 
                                    ticket.getResolvedAt().isAfter(startOfMonth) && 
                                    ticket.getResolvedAt().isBefore(endOfMonth))
                    .count();
            ticketsResolvedByMonth.put(monthKey, count);
        }
        stats.setTicketsResolvedByMonth(ticketsResolvedByMonth);
        
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/technician-performance")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getTechnicianPerformance() {
        // This would be a more complex implementation to calculate technician performance metrics
        // Such as average resolution time, tickets resolved, etc.
        
        // For now, we'll return a placeholder
        Map<String, Object> performance = new HashMap<>();
        performance.put("message", "Technician performance metrics would be calculated here");
        
        return ResponseEntity.ok(performance);
    }
}
