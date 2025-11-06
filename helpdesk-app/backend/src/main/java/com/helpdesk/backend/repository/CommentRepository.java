package com.helpdesk.backend.repository;

import com.helpdesk.backend.model.Comment;
import com.helpdesk.backend.model.Ticket;
import com.helpdesk.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByTicket(Ticket ticket);
    
    List<Comment> findByTicketAndIsInternalFalse(Ticket ticket);
    
    List<Comment> findByTicketAndIsInternalTrue(Ticket ticket);
    
    List<Comment> findByUser(User user);
    
    List<Comment> findByTicketOrderByCreatedAtDesc(Ticket ticket);
}
