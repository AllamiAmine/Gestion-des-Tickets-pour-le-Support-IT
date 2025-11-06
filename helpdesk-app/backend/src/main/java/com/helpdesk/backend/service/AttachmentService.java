package com.helpdesk.backend.service;

import com.helpdesk.backend.model.Attachment;
import com.helpdesk.backend.model.Ticket;
import com.helpdesk.backend.repository.AttachmentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class AttachmentService {

    private final AttachmentRepository attachmentRepository;

    private final Path uploadRoot;

    public AttachmentService(AttachmentRepository attachmentRepository,
                             @Value("${helpdesk.upload.dir:uploads}") String uploadDir) throws IOException {
        this.attachmentRepository = attachmentRepository;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(this.uploadRoot);
    }

    public List<Attachment> saveAttachments(Ticket ticket, List<MultipartFile> files) throws IOException {
        List<Attachment> saved = new ArrayList<>();
        if (files == null) return saved;
        for (MultipartFile file : files) {
            if (file.isEmpty()) continue;
            String original = Path.of(file.getOriginalFilename() == null ? "file" : file.getOriginalFilename()).getFileName().toString();
            String ext = "";
            int dot = original.lastIndexOf('.');
            if (dot >= 0) ext = original.substring(dot);
            String storedName = UUID.randomUUID() + ext;

            Path ticketDir = uploadRoot.resolve("ticket-" + ticket.getId());
            Files.createDirectories(ticketDir);
            Path target = ticketDir.resolve(storedName);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            Attachment a = new Attachment();
            a.setTicket(ticket);
            a.setFilename(original);
            a.setContentType(file.getContentType() == null ? "application/octet-stream" : file.getContentType());
            a.setSize(file.getSize());
            a.setStoragePath(uploadRoot.relativize(target).toString());
            saved.add(attachmentRepository.save(a));
        }
        return saved;
    }
}
