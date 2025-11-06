package com.helpdesk.backend.controller;

import com.helpdesk.backend.model.Comment;
import com.helpdesk.backend.enums.Role;
import com.helpdesk.backend.model.Ticket;
import com.helpdesk.backend.model.User;
import com.helpdesk.backend.payload.request.CommentRequest;
import com.helpdesk.backend.payload.response.CommentResponse;
import com.helpdesk.backend.payload.response.MessageResponse;
import com.helpdesk.backend.repository.CommentRepository;
import com.helpdesk.backend.repository.TicketRepository;
import com.helpdesk.backend.repository.UserRepository;
import com.helpdesk.backend.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/tickets/{ticketId}/comments")
public class CommentController {
    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public ResponseEntity<?> getTicketComments(@PathVariable Long ticketId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        // Check if user has permission to view this ticket's comments
        if (currentUser.getRole() != Role.ADMIN && 
            currentUser.getRole() != Role.TECHNICIAN && 
            !ticket.getCreatedBy().getId().equals(currentUser.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new MessageResponse("Access denied"));
        }

        List<Comment> comments;
        
        // Regular users can only see public comments
        if (currentUser.getRole() == Role.USER) {
            comments = commentRepository.findByTicketAndIsInternalFalse(ticket);
        } else {
            // Admins and technicians can see all comments
            comments = commentRepository.findByTicketOrderByCreatedAtDesc(ticket);
        }

        List<CommentResponse> commentResponses = comments.stream()
                .map(CommentResponse::fromComment)
                .collect(Collectors.toList());

        return ResponseEntity.ok(commentResponses);
    }

    @PostMapping
    public ResponseEntity<?> addComment(@PathVariable Long ticketId, @Valid @RequestBody CommentRequest commentRequest) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        // Check if user has permission to comment on this ticket
        if (currentUser.getRole() != Role.ADMIN && 
            currentUser.getRole() != Role.TECHNICIAN && 
            !ticket.getCreatedBy().getId().equals(currentUser.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new MessageResponse("Access denied"));
        }

        // Regular users cannot create internal comments
        if (currentUser.getRole() == Role.USER && commentRequest.isInternal()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new MessageResponse("Regular users cannot create internal comments"));
        }

        Comment comment = new Comment();
        comment.setContent(commentRequest.getContent());
        comment.setInternal(commentRequest.isInternal());
        comment.setTicket(ticket);
        comment.setUser(currentUser);

        Comment savedComment = commentRepository.save(comment);

        return ResponseEntity.status(HttpStatus.CREATED).body(CommentResponse.fromComment(savedComment));
    }

    @PutMapping("/{commentId}")
    public ResponseEntity<?> updateComment(
            @PathVariable Long ticketId,
            @PathVariable Long commentId,
            @Valid @RequestBody CommentRequest commentRequest) {
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (!ticketRepository.existsById(ticketId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Ticket not found"));
        }

        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));

        // Verify the comment belongs to the specified ticket
        if (!comment.getTicket().getId().equals(ticketId)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse("Comment does not belong to the specified ticket"));
        }

        // Check if user has permission to update this comment
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isCommentAuthor = comment.getUser().getId().equals(currentUser.getId());

        if (!isAdmin && !isCommentAuthor) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new MessageResponse("You can only update your own comments"));
        }

        // Regular users cannot create internal comments
        if (currentUser.getRole() == Role.USER && commentRequest.isInternal()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new MessageResponse("Regular users cannot create internal comments"));
        }

        comment.setContent(commentRequest.getContent());
        
        // Only allow changing internal status if admin or technician
        if (currentUser.getRole() == Role.ADMIN || currentUser.getRole() == Role.TECHNICIAN) {
            comment.setInternal(commentRequest.isInternal());
        }

        Comment updatedComment = commentRepository.save(comment);

        return ResponseEntity.ok(CommentResponse.fromComment(updatedComment));
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<?> deleteComment(@PathVariable Long ticketId, @PathVariable Long commentId) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (!ticketRepository.existsById(ticketId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Ticket not found"));
        }

        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));

        // Verify the comment belongs to the specified ticket
        if (!comment.getTicket().getId().equals(ticketId)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new MessageResponse("Comment does not belong to the specified ticket"));
        }

        // Check if user has permission to delete this comment
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isCommentAuthor = comment.getUser().getId().equals(currentUser.getId());

        if (!isAdmin && !isCommentAuthor) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new MessageResponse("You can only delete your own comments"));
        }

        commentRepository.delete(comment);

        return ResponseEntity.ok(new MessageResponse("Comment deleted successfully"));
    }
}
