package com.example.ticketing_system.controller;

import com.example.ticketing_system.dto.*;
import com.example.ticketing_system.model.TicketStatus;
import com.example.ticketing_system.service.FileStorageService;
import com.example.ticketing_system.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    @Autowired
    private TicketService ticketService;

    @Autowired
    private FileStorageService fileStorageService;

    // Search and filter tickets 
    @GetMapping
    public ResponseEntity<Page<TicketDTO>> searchTickets(TicketSearchCriteria criteria, Pageable pageable) {
        return ResponseEntity.ok(ticketService.searchTickets(criteria, pageable));
    }

    // Create a new ticket 
    @PostMapping
    @PreAuthorize("hasAuthority('USER')")
    public ResponseEntity<TicketDTO> createTicket(@Valid @RequestBody TicketRequest ticketRequest, Authentication authentication) {
        String userEmail = authentication.getName();
        TicketDTO createdTicket = ticketService.createTicket(ticketRequest, userEmail);
        return new ResponseEntity<>(createdTicket, HttpStatus.CREATED);
    }

    // Get a specific ticket by ID
    @GetMapping("/{id}")
    public ResponseEntity<TicketDTO> getTicketById(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(ticketService.getTicketById(id, authentication.getName()));
    }

    // Add a comment to a ticket
    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentDTO> addComment(@PathVariable Long id, @RequestBody String content, Authentication authentication) {
        return ResponseEntity.ok(ticketService.addComment(id, content, authentication.getName()));
    }

    // Get all comments for a ticket
    @GetMapping("/{id}/comments")
    public ResponseEntity<List<CommentDTO>> getComments(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(ticketService.getCommentsForTicket(id, authentication.getName()));
    }

    // Update ticket status 
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyAuthority('SUPPORT_AGENT', 'ADMIN')")
    public ResponseEntity<TicketDTO> updateTicketStatus(@PathVariable Long id, @RequestParam TicketStatus status, Authentication authentication) {
        return ResponseEntity.ok(ticketService.updateTicketStatus(id, status, authentication.getName()));
    }
    
    // Assign a ticket to a support agent 
    @PutMapping("/{id}/assign")
    @PreAuthorize("hasAnyAuthority('SUPPORT_AGENT', 'ADMIN')")
    public ResponseEntity<TicketDTO> assignTicket(@PathVariable Long id, @RequestParam Long agentId, Authentication authentication) {
        return ResponseEntity.ok(ticketService.assignTicket(id, agentId, authentication.getName()));
    }
    
    // Rate a resolved ticket 
    @PostMapping("/{id}/rate")
    @PreAuthorize("hasAuthority('USER')")
    public ResponseEntity<Void> rateTicket(@PathVariable Long id, @Valid @RequestBody RatingRequest ratingRequest, Authentication authentication) {
        ticketService.rateTicket(id, ratingRequest, authentication.getName());
        return ResponseEntity.ok().build();
    }
    
    // Attach a file to a ticket
    @PostMapping("/{id}/attachments")
    public ResponseEntity<String> uploadAttachment(@PathVariable Long id, @RequestParam("file") MultipartFile file, Authentication authentication) {
        fileStorageService.storeFile(file, id, authentication.getName());
        return ResponseEntity.ok("File uploaded successfully.");
    }
    
    // Download an attachment
    @GetMapping("/attachments/{fileId}")
    public ResponseEntity<Resource> downloadFile(@PathVariable Long fileId, Authentication authentication) {
        Resource resource = fileStorageService.loadFileAsResource(fileId, authentication.getName());
        String contentType = "application/octet-stream"; // Generic binary file type
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }
}
