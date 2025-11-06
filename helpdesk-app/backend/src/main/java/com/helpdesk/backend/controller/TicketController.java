package com.helpdesk.backend.controller;

import com.helpdesk.backend.enums.Role;
import com.helpdesk.backend.model.Ticket;
import com.helpdesk.backend.model.TicketCategory;
import com.helpdesk.backend.model.TicketPriority;
import com.helpdesk.backend.model.TicketStatus;
import com.helpdesk.backend.model.User;
import com.helpdesk.backend.payload.request.TicketRequest;
import com.helpdesk.backend.payload.request.TicketUpdateRequest;
import com.helpdesk.backend.payload.response.MessageResponse;
import com.helpdesk.backend.payload.response.PageResponse;
import com.helpdesk.backend.payload.response.TicketResponse;
import com.helpdesk.backend.repository.TicketRepository;
import com.helpdesk.backend.repository.UserRepository;
import com.helpdesk.backend.security.services.UserDetailsImpl;
import jakarta.validation.Valid;
import org.hibernate.exception.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/tickets")
public class TicketController {
    private static final Logger LOGGER = LoggerFactory.getLogger(TicketController.class);
    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private UserRepository userRepository;


    @GetMapping
    public ResponseEntity<?> getAllTickets(
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) TicketPriority priority,
            @RequestParam(required = false) TicketCategory category,
            @RequestParam(required = false) Long createdById,
            @RequestParam(required = false) Long assignedToId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt,desc") String[] sort) {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        String[] sortParams = sort[0].split(",");
        String sortField = sortParams[0];
        String sortDirection = sortParams.length > 1 ? sortParams[1] : "asc";
        
        Sort.Direction direction = sortDirection.equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC;
        Sort sortOrder = Sort.by(direction, sortField);
        
        Pageable pageable = PageRequest.of(page, size, sortOrder);
        
        Page<Ticket> ticketsPage;
        
        // If user is not an admin or technician, only show their tickets
        if (currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.TECHNICIAN) {
            createdById = currentUser.getId();
        }
        
        ticketsPage = ticketRepository.findTicketsWithFilters(status, priority, category, createdById, assignedToId, pageable);
        
        List<TicketResponse> content = ticketsPage.getContent().stream()
                .map(TicketResponse::fromTicket)
                .collect(Collectors.toList());
        
        PageResponse<TicketResponse> pageResponse = new PageResponse<>(content,
                ticketsPage.getNumber(),
                ticketsPage.getSize(),
                ticketsPage.getTotalElements(),
                ticketsPage.getTotalPages());
        
        return ResponseEntity.ok(pageResponse);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getTicketById(@PathVariable Long id) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        // Check if user has permission to view this ticket
        if (currentUser.getRole() != Role.ADMIN && 
            currentUser.getRole() != Role.TECHNICIAN && 
            !ticket.getCreatedBy().getId().equals(currentUser.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new MessageResponse("Access denied"));
        }

        return ResponseEntity.ok(TicketResponse.fromTicket(ticket));
    }

    @PostMapping
    public ResponseEntity<?> createTicket(@Valid @RequestBody TicketRequest ticketRequest) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        try {
            LOGGER.debug("Creating ticket for user id={} with payload: title='{}', priority={}, category={}",
                    currentUser.getId(), ticketRequest.getTitle(), ticketRequest.getPriority(), ticketRequest.getCategory());

            Ticket ticket = new Ticket();
            ticket.setTitle(ticketRequest.getTitle());
            ticket.setDescription(ticketRequest.getDescription());
            ticket.setPriority(ticketRequest.getPriority());
            ticket.setCategory(ticketRequest.getCategory());
            ticket.setStatus(TicketStatus.OPEN);
            ticket.setCreatedBy(currentUser);

            Ticket savedTicket = ticketRepository.save(ticket);
            return new ResponseEntity<>(TicketResponse.fromTicket(savedTicket), HttpStatus.CREATED);
        } catch (DataIntegrityViolationException ex) {
            LOGGER.error("Data integrity violation while creating ticket: {}", ex.getMessage(), ex);
            return new ResponseEntity<>(
                    new MessageResponse("Data integrity error while creating ticket: " + rootMessage(ex)),
                    HttpStatus.BAD_REQUEST
            );
        } catch (ConstraintViolationException ex) {
            LOGGER.error("Constraint violation while creating ticket: {}", ex.getMessage(), ex);
            return new ResponseEntity<>(
                    new MessageResponse("Constraint violation while creating ticket: " + rootMessage(ex)),
                    HttpStatus.BAD_REQUEST
            );
        } catch (Exception ex) {
            LOGGER.error("Unexpected error while creating ticket", ex);
            return new ResponseEntity<>(
                    new MessageResponse("Unexpected error while creating ticket: " + rootMessage(ex)),
                    HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    private static String rootMessage(Throwable ex) {
        Throwable cur = ex;
        String last = ex.getMessage();
        while (cur != null) {
            if (cur.getMessage() != null) {
                last = cur.getMessage();
            }
            cur = cur.getCause();
        }
        return last;
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTicket(@PathVariable Long id, @Valid @RequestBody TicketUpdateRequest ticketUpdateRequest) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        // Check if user has permission to update this ticket
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isTechnician = currentUser.getRole() == Role.TECHNICIAN;
        boolean isCreator = ticket.getCreatedBy().getId().equals(currentUser.getId());

        if (!isAdmin && !isTechnician && !isCreator) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new MessageResponse("Access denied"));
        }

        // Regular users can only update their own tickets and only certain fields
        if (!isAdmin && !isTechnician) {
            if (ticketUpdateRequest.getTitle() != null) {
                ticket.setTitle(ticketUpdateRequest.getTitle());
            }
            if (ticketUpdateRequest.getDescription() != null) {
                ticket.setDescription(ticketUpdateRequest.getDescription());
            }
            if (ticketUpdateRequest.getPriority() != null) {
                ticket.setPriority(ticketUpdateRequest.getPriority());
            }
            if (ticketUpdateRequest.getCategory() != null) {
                ticket.setCategory(ticketUpdateRequest.getCategory());
            }
        } else {
            // Admins and technicians can update all fields
            if (ticketUpdateRequest.getTitle() != null) {
                ticket.setTitle(ticketUpdateRequest.getTitle());
            }
            if (ticketUpdateRequest.getDescription() != null) {
                ticket.setDescription(ticketUpdateRequest.getDescription());
            }
            if (ticketUpdateRequest.getStatus() != null) {
                ticket.setStatus(ticketUpdateRequest.getStatus());
            }
            if (ticketUpdateRequest.getPriority() != null) {
                ticket.setPriority(ticketUpdateRequest.getPriority());
            }
            if (ticketUpdateRequest.getCategory() != null) {
                ticket.setCategory(ticketUpdateRequest.getCategory());
            }
            if (ticketUpdateRequest.getAssignedToId() != null) {
                User assignedTo = userRepository.findById(ticketUpdateRequest.getAssignedToId())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assigned user not found"));
                ticket.setAssignedTo(assignedTo);
            }
        }

        Ticket updatedTicket = ticketRepository.save(ticket);

        return ResponseEntity.ok(TicketResponse.fromTicket(updatedTicket));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteTicket(@PathVariable Long id) {
        if (!ticketRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse("Ticket not found"));
        }

        ticketRepository.deleteById(id);
        return ResponseEntity.ok(new MessageResponse("Ticket deleted successfully"));
    }
    
    @PutMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<?> assignTicket(@PathVariable Long id, @RequestParam Long technicianId) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
                
        User technician = userRepository.findById(technicianId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Technician not found"));
                
        // Verify the assigned user is a technician or admin
        if (technician.getRole() != Role.TECHNICIAN && technician.getRole() != Role.ADMIN) {
            return ResponseEntity.badRequest().body(new MessageResponse("User is not a technician or admin"));
        }
        
        ticket.setAssignedTo(technician);
        if (ticket.getStatus() == TicketStatus.OPEN) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
        }
        
        Ticket updatedTicket = ticketRepository.save(ticket);
        return ResponseEntity.ok(TicketResponse.fromTicket(updatedTicket));
    }
    
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'TECHNICIAN')")
    public ResponseEntity<?> updateTicketStatus(@PathVariable Long id, @RequestParam TicketStatus status) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
                
        ticket.setStatus(status);
        Ticket updatedTicket = ticketRepository.save(ticket);
        
        return ResponseEntity.ok(TicketResponse.fromTicket(updatedTicket));
    }
}
