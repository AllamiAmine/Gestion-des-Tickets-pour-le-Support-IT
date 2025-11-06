package com.helpdesk.backend.repository;

import com.helpdesk.backend.model.Attachment;
import com.helpdesk.backend.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
    List<Attachment> findByTicketOrderByUploadedAtAsc(Ticket ticket);
}
