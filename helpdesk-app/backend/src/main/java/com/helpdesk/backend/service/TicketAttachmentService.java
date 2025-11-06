package com.helpdesk.backend.service;

import com.helpdesk.backend.enums.Role;
import com.helpdesk.backend.model.Ticket;
import com.helpdesk.backend.model.TicketAttachment;
import com.helpdesk.backend.model.User;
import com.helpdesk.backend.repository.TicketAttachmentRepository;
import com.helpdesk.backend.repository.TicketRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.net.MalformedURLException;
import java.nio.file.Path;
import java.util.List;

@Service
public class TicketAttachmentService {

    private final TicketAttachmentRepository attachmentRepository;
    private final TicketRepository ticketRepository;
    private final FileStorageService fileStorageService;

    @Autowired
    public TicketAttachmentService(
            TicketAttachmentRepository attachmentRepository,
            TicketRepository ticketRepository,
            FileStorageService fileStorageService) {
        this.attachmentRepository = attachmentRepository;
        this.ticketRepository = ticketRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    public TicketAttachment saveAttachment(MultipartFile file, Long ticketId, User currentUser) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new RuntimeException("Ticket not found with id: " + ticketId));

        // Store the file
        String fileName = fileStorageService.storeFile(file);

        // Create attachment entity
        TicketAttachment attachment = new TicketAttachment();
        attachment.setFileName(file.getOriginalFilename());
        attachment.setFileType(file.getContentType());
        attachment.setFilePath(fileName);
        attachment.setFileSize(file.getSize());
        attachment.setTicket(ticket);
        attachment.setUser(currentUser);

        return attachmentRepository.save(attachment);
    }

    public List<TicketAttachment> getAttachmentsByTicketId(Long ticketId) {
        return attachmentRepository.findByTicketId(ticketId);
    }

    public Resource loadFileAsResource(Long attachmentId) {
        try {
            TicketAttachment attachment = attachmentRepository.findById(attachmentId)
                    .orElseThrow(() -> new RuntimeException("Attachment not found with id: " + attachmentId));
            
            Path filePath = fileStorageService.getFilePath(attachment.getFilePath());
            Resource resource = new UrlResource(filePath.toUri());
            
            if (resource.exists()) {
                return resource;
            } else {
                throw new RuntimeException("File not found: " + attachment.getFilePath());
            }
        } catch (MalformedURLException ex) {
            throw new RuntimeException("File not found", ex);
        }
    }

    @Transactional
    public void deleteAttachment(Long attachmentId, User currentUser) {
        TicketAttachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new RuntimeException("Attachment not found with id: " + attachmentId));
        
        // Check if user has permission to delete (owner, technician, or admin)
        boolean isOwner = attachment.getUser().getId().equals(currentUser.getId());
        boolean isTechnicianOrAdmin = currentUser.getRole() == Role.TECHNICIAN || 
                                     currentUser.getRole() == Role.ADMIN;
        
        if (!isOwner && !isTechnicianOrAdmin) {
            throw new RuntimeException("You don't have permission to delete this attachment");
        }
        
        // Delete the physical file
        fileStorageService.deleteFile(attachment.getFilePath());
        
        // Delete the database record
        attachmentRepository.delete(attachment);
    }
}
