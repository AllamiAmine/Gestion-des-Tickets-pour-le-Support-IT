package com.helpdesk.backend.config;

import com.helpdesk.backend.enums.Role;
import com.helpdesk.backend.model.User;
import com.helpdesk.backend.repository.UserRepository;
import com.helpdesk.backend.repository.TicketRepository;
import com.helpdesk.backend.repository.CommentRepository;
import com.helpdesk.backend.repository.AttachmentRepository;
import com.helpdesk.backend.repository.TicketAttachmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * DataInitializer is a Spring Boot CommandLineRunner that initializes the database with default users and tickets.
 * It is used to populate the database with sample data for testing and demonstration purposes.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private AttachmentRepository attachmentRepository;

    @Autowired
    private TicketAttachmentRepository ticketAttachmentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        try {
            System.out.println("=== DATA INITIALIZER STARTING ===");
            
            // Force fresh initialization - temporary for fixing auth issues
            long userCount = userRepository.count();
            System.out.println("Current user count: " + userCount);
            
            if (userCount > 0) {
                System.out.println("Clearing existing data for fresh initialization...");
                // Delete child entities first to satisfy FK constraints
                commentRepository.deleteAll();
                System.out.println("Comments cleared successfully");

                attachmentRepository.deleteAll();
                System.out.println("Attachments cleared successfully");

                ticketAttachmentRepository.deleteAll();
                System.out.println("Ticket attachments cleared successfully");

                ticketRepository.deleteAll();
                System.out.println("Tickets cleared successfully");

                userRepository.deleteAll();
                System.out.println("Users cleared successfully");
            }
            
            System.out.println("Initializing fresh users...");
            initializeUsers();
            
            // Verify users were created
            long newUserCount = userRepository.count();
            System.out.println("Users created successfully. New count: " + newUserCount);
            
            System.out.println("=== DATA INITIALIZER COMPLETED ===");
            
        } catch (Exception e) {
            System.err.println("=== DATA INITIALIZER FAILED ===");
            System.err.println("Error: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    private void initializeUsers() {
        System.out.println("Initializing default users...");

        // Create admin user
        User admin = new User();
        admin.setUsername("admin");
        admin.setFirstName("System");
        admin.setLastName("Administrator");
        admin.setEmail("admin@helpdesk.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRole(Role.ADMIN);
        userRepository.save(admin);
        System.out.println("Created admin user: " + admin.getUsername());

        // Create technician users
        User tech1 = new User();
        tech1.setUsername("tech1");
        tech1.setFirstName("Tech");
        tech1.setLastName("Support");
        tech1.setEmail("tech1@helpdesk.com");
        tech1.setPassword(passwordEncoder.encode("tech123"));
        tech1.setRole(Role.TECHNICIAN);
        userRepository.save(tech1);
        System.out.println("Created technician user: " + tech1.getUsername());

        User tech2 = new User();
        tech2.setUsername("tech2");
        tech2.setFirstName("Technical");
        tech2.setLastName("Expert");
        tech2.setEmail("tech2@helpdesk.com");
        tech2.setPassword(passwordEncoder.encode("tech123"));
        tech2.setRole(Role.TECHNICIAN);
        userRepository.save(tech2);
        System.out.println("Created technician user: " + tech2.getUsername());

        // Create regular users
        User user1 = new User();
        user1.setUsername("user1");
        user1.setFirstName("John");
        user1.setLastName("Doe");
        user1.setEmail("user1@helpdesk.com");
        user1.setPassword(passwordEncoder.encode("user123"));
        user1.setRole(Role.USER);
        userRepository.save(user1);
        System.out.println("Created regular user: " + user1.getUsername());

        User user2 = new User();
        user2.setUsername("user2");
        user2.setFirstName("Jane");
        user2.setLastName("Smith");
        user2.setEmail("user2@helpdesk.com");
        user2.setPassword(passwordEncoder.encode("user123"));
        user2.setRole(Role.USER);
        userRepository.save(user2);
        System.out.println("Created regular user: " + user2.getUsername());

        System.out.println("Default users created successfully!");
    }

    // Temporarily commented out due to schema issue
    /*
    private void initializeTickets() {
        System.out.println("Initializing sample tickets...");

        // Get all technicians and regular users for ticket assignment
        List<User> technicians = userRepository.findByRole(Role.TECHNICIAN);
        List<User> regularUsers = userRepository.findByRole(Role.USER);
        

        // Create sample tickets
        List<Ticket> tickets = new ArrayList<>();

        // Sample ticket 1 - Open
        Ticket ticket1 = new Ticket();
        ticket1.setTitle("Cannot access email");
        ticket1.setDescription("I'm unable to access my email since this morning. I've tried restarting my computer but it didn't help.");
        ticket1.setStatus(TicketStatus.OPEN);
        ticket1.setPriority(TicketPriority.HIGH);
        ticket1.setCategory(TicketCategory.EMAIL_ISSUE);
        ticket1.setCreatedBy(regularUsers.get(0));
        tickets.add(ticket1);

        // Sample ticket 2 - In Progress
        Ticket ticket2 = new Ticket();
        ticket2.setTitle("Printer not working");
        ticket2.setDescription("The office printer on the 2nd floor is not responding to print jobs.");
        ticket2.setStatus(TicketStatus.IN_PROGRESS);
        ticket2.setPriority(TicketPriority.MEDIUM);
        ticket2.setCategory(TicketCategory.PRINTER_ISSUE);
        ticket2.setCreatedBy(regularUsers.get(0));
        ticket2.setAssignedTo(technicians.get(0));
        tickets.add(ticket2);

        // Sample ticket 3 - Resolved
        Ticket ticket3 = new Ticket();
        ticket3.setTitle("Need software installation");
        ticket3.setDescription("I need Adobe Photoshop installed on my workstation for a new project.");
        ticket3.setStatus(TicketStatus.RESOLVED);
        ticket3.setPriority(TicketPriority.LOW);
        ticket3.setCategory(TicketCategory.SOFTWARE);
        ticket3.setCreatedBy(regularUsers.get(1));
        ticket3.setAssignedTo(technicians.get(1));
        ticket3.setResolvedAt(LocalDateTime.now().minusDays(1));
        tickets.add(ticket3);

        // Sample ticket 4 - Closed
        Ticket ticket4 = new Ticket();
        ticket4.setTitle("Monitor display issues");
        ticket4.setDescription("My monitor keeps flickering and sometimes goes black for a few seconds.");
        ticket4.setStatus(TicketStatus.CLOSED);
        ticket4.setPriority(TicketPriority.MEDIUM);
        ticket4.setCategory(TicketCategory.HARDWARE);
        ticket4.setCreatedBy(regularUsers.get(1));
        ticket4.setAssignedTo(technicians.get(0));
        ticket4.setResolvedAt(LocalDateTime.now().minusDays(5));
        tickets.add(ticket4);

        // Sample ticket 5 - Critical
        Ticket ticket5 = new Ticket();
        ticket5.setTitle("Server down");
        ticket5.setDescription("The main application server is not responding and all users are affected.");
        ticket5.setStatus(TicketStatus.IN_PROGRESS);
        ticket5.setPriority(TicketPriority.CRITICAL);
        ticket5.setCategory(TicketCategory.NETWORK);
        ticket5.setCreatedBy(regularUsers.get(0));
        ticket5.setAssignedTo(technicians.get(1));
        tickets.add(ticket5);

        // Save all tickets
        ticketRepository.saveAll(tickets);

        // Add comments to tickets
        addCommentsToTicket(ticket2, regularUsers.get(0), technicians.get(0));
        addCommentsToTicket(ticket3, regularUsers.get(1), technicians.get(1));
        addCommentsToTicket(ticket5, regularUsers.get(0), technicians.get(1));

        System.out.println("Sample tickets created successfully!");
    }

    private void addCommentsToTicket(Ticket ticket, User user, User technician) {
        // User comment
        Comment userComment = new Comment();
        userComment.setContent("Any updates on this issue?");
        userComment.setTicket(ticket);
        userComment.setUser(user);
        userComment.setInternal(false);
        commentRepository.save(userComment);

        // Technician public comment
        Comment techComment = new Comment();
        techComment.setContent("I'm currently investigating this issue and will update you soon.");
        techComment.setTicket(ticket);
        techComment.setUser(technician);
        techComment.setInternal(false);
        commentRepository.save(techComment);

        // Technician internal comment
        Comment internalComment = new Comment();
        internalComment.setContent("Internal note: This appears to be related to the system upgrade from last week.");
        internalComment.setTicket(ticket);
        internalComment.setUser(technician);
        internalComment.setInternal(true);
        commentRepository.save(internalComment);
    }
    */
}
