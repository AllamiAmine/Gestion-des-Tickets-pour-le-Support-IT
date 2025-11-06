package com.helpdesk.backend.controller;

import com.helpdesk.backend.enums.Role;
import com.helpdesk.backend.model.TicketAttachment;
import com.helpdesk.backend.model.User;
import com.helpdesk.backend.payload.response.AttachmentResponse;
import com.helpdesk.backend.security.services.UserDetailsImpl;
import com.helpdesk.backend.service.TicketAttachmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tickets/{ticketId}/attachments")
public class AttachmentController {

    private final TicketAttachmentService attachmentService;

    @Autowired
    public AttachmentController(TicketAttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    @GetMapping
    public ResponseEntity<List<AttachmentResponse>> getAttachments(@PathVariable Long ticketId) {
        List<TicketAttachment> attachments = attachmentService.getAttachmentsByTicketId(ticketId);
        
        List<AttachmentResponse> response = attachments.stream()
                .map(attachment -> {
                    String downloadUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                            .path("/api/tickets/{ticketId}/attachments/{attachmentId}/download")
                            .buildAndExpand(ticketId, attachment.getId())
                            .toUriString();
                    
                    return new AttachmentResponse(
                            attachment.getId(),
                            attachment.getFileName(),
                            attachment.getFileType(),
                            attachment.getFileSize(),
                            downloadUrl,
                            attachment.getUser().getUsername(),
                            attachment.getCreatedAt()
                    );
                })
                .collect(Collectors.toList());
        
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<AttachmentResponse> uploadAttachment(
            @PathVariable Long ticketId,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        
        User currentUser = new User();
        currentUser.setId(userDetails.getId());
        currentUser.setUsername(userDetails.getUsername());
        currentUser.setRole(Role.valueOf(userDetails.getRole()));
        
        TicketAttachment attachment = attachmentService.saveAttachment(file, ticketId, currentUser);
        
        String downloadUrl = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/tickets/{ticketId}/attachments/{attachmentId}/download")
                .buildAndExpand(ticketId, attachment.getId())
                .toUriString();
        
        AttachmentResponse response = new AttachmentResponse(
                attachment.getId(),
                attachment.getFileName(),
                attachment.getFileType(),
                attachment.getFileSize(),
                downloadUrl,
                userDetails.getUsername(),
                attachment.getCreatedAt()
        );
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{attachmentId}/download")
    public ResponseEntity<Resource> downloadAttachment(
            @PathVariable Long ticketId,
            @PathVariable Long attachmentId) {
        
        Resource resource = attachmentService.loadFileAsResource(attachmentId);
        
        // Try to determine file's content type
        String contentType = "application/octet-stream";
        
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }

    @DeleteMapping("/{attachmentId}")
    @PreAuthorize("hasAnyRole('USER', 'TECHNICIAN', 'ADMIN')")
    public ResponseEntity<?> deleteAttachment(
            @PathVariable Long ticketId,
            @PathVariable Long attachmentId,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        
        User currentUser = new User();
        currentUser.setId(userDetails.getId());
        currentUser.setUsername(userDetails.getUsername());
        currentUser.setRole(Role.valueOf(userDetails.getRole()));
        
        attachmentService.deleteAttachment(attachmentId, currentUser);
        
        return ResponseEntity.ok().build();
    }
}
