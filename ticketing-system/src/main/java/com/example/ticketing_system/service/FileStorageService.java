package com.example.ticketing_system.service;

import com.example.ticketing_system.exception.ResourceNotFoundException;
import com.example.ticketing_system.model.Attachment;
import com.example.ticketing_system.model.Ticket;
import com.example.ticketing_system.model.User;
import com.example.ticketing_system.repository.AttachmentRepository;
import com.example.ticketing_system.repository.TicketRepository;
import com.example.ticketing_system.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

@Service
public class FileStorageService {

    @Autowired
    private AttachmentRepository attachmentRepository;
    @Autowired
    private TicketRepository ticketRepository;
    @Autowired
    private UserRepository userRepository;

    public void storeFile(MultipartFile file, Long ticketId, String username) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id " + ticketId));
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Security check: Only ticket creator, assignee or admin can attach files
        if (!ticket.getCreatedBy().getId().equals(user.getId()) &&
            (ticket.getAssignedTo() == null || !ticket.getAssignedTo().getId().equals(user.getId())) &&
            !user.getRole().name().equals("ADMIN")) {
            throw new AccessDeniedException("You do not have permission to attach files to this ticket.");
        }

        String fileName = StringUtils.cleanPath(file.getOriginalFilename());
        try {
            Attachment attachment = new Attachment();
            attachment.setFileName(fileName);
            attachment.setFileType(file.getContentType());
            attachment.setData(file.getBytes());
            attachment.setTicket(ticket);
            attachmentRepository.save(attachment);
        } catch (IOException ex) {
            throw new RuntimeException("Could not store file " + fileName + ". Please try again!", ex);
        }
    }

    public Resource loadFileAsResource(Long fileId, String username) {
        Attachment attachment = attachmentRepository.findById(fileId)
                .orElseThrow(() -> new ResourceNotFoundException("File not found with id " + fileId));
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Ticket ticket = attachment.getTicket();

        // Security check: Only ticket creator, assignee or admin can download files
        if (!ticket.getCreatedBy().getId().equals(user.getId()) &&
            (ticket.getAssignedTo() == null || !ticket.getAssignedTo().getId().equals(user.getId())) &&
            !user.getRole().name().equals("ADMIN")) {
            throw new AccessDeniedException("You do not have permission to download this file.");
        }

        return new ByteArrayResource(attachment.getData());
    }
}
