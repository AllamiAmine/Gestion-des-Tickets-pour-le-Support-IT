package com.helpdesk.backend.repository;

import com.helpdesk.backend.model.Ticket;
import com.helpdesk.backend.model.TicketCategory;
import com.helpdesk.backend.model.TicketPriority;
import com.helpdesk.backend.model.TicketStatus;
import com.helpdesk.backend.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByCreatedBy(User user);
    
    List<Ticket> findByAssignedTo(User technician);
    
    List<Ticket> findByStatus(TicketStatus status);
    
    List<Ticket> findByPriority(TicketPriority priority);
    
    List<Ticket> findByCategory(TicketCategory category);
    
    Page<Ticket> findByCreatedBy(User user, Pageable pageable);
    
    Page<Ticket> findByAssignedTo(User technician, Pageable pageable);
    
    Page<Ticket> findByStatus(TicketStatus status, Pageable pageable);
    
    @Query("SELECT t FROM Ticket t WHERE " +
           "(:status IS NULL OR t.status = :status) AND " +
           "(:priority IS NULL OR t.priority = :priority) AND " +
           "(:category IS NULL OR t.category = :category) AND " +
           "(:createdById IS NULL OR t.createdBy.id = :createdById) AND " +
           "(:assignedToId IS NULL OR t.assignedTo.id = :assignedToId)")
    Page<Ticket> findTicketsWithFilters(
            TicketStatus status,
            TicketPriority priority,
            TicketCategory category,
            Long createdById,
            Long assignedToId,
            Pageable pageable);
    
    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.status = :status")
    Long countByStatus(TicketStatus status);
    
    @Query("SELECT COUNT(t) FROM Ticket t WHERE t.createdAt BETWEEN :startDate AND :endDate")
    Long countTicketsCreatedBetween(LocalDateTime startDate, LocalDateTime endDate);
    
    @Query("SELECT AVG(DATEDIFF(t.resolvedAt, t.createdAt)) FROM Ticket t WHERE t.resolvedAt IS NOT NULL")
    Double getAverageResolutionTimeInDays();
}
