package com.example.ticketing_system.service;

import com.example.ticketing_system.dto.*;
import com.example.ticketing_system.exception.ResourceNotFoundException;
import com.example.ticketing_system.model.*;
import com.example.ticketing_system.repository.*;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TicketService {

    @Autowired private TicketRepository ticketRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private CommentRepository commentRepository;
    @Autowired private RatingRepository ratingRepository;
    @Autowired private EmailService emailService;

   
    private TicketDTO convertToDto(Ticket ticket) {
        TicketDTO dto = new TicketDTO();
        dto.setId(ticket.getId());
        dto.setSubject(ticket.getSubject());
        dto.setDescription(ticket.getDescription());
        dto.setStatus(ticket.getStatus());
        dto.setPriority(ticket.getPriority());
        dto.setCreatedAt(ticket.getCreatedAt());
        dto.setUpdatedAt(ticket.getUpdatedAt());
        dto.setCreatedBy(ticket.getCreatedBy().getName());
        dto.setAssignedTo(ticket.getAssignedTo() != null ? ticket.getAssignedTo().getName() : "Unassigned");
        if (ticket.getComments() != null) {
            dto.setComments(ticket.getComments().stream().map(this::convertCommentToDto).collect(Collectors.toList()));
        }
        return dto;
    }

    private CommentDTO convertCommentToDto(Comment comment) {
        CommentDTO dto = new CommentDTO();
        dto.setId(comment.getId());
        dto.setContent(comment.getContent());
        dto.setAuthorName(comment.getAuthor().getName());
        dto.setCreatedAt(comment.getCreatedAt());
        return dto;
    }

    @Transactional
    public TicketDTO createTicket(TicketRequest ticketRequest, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + userEmail));

        Ticket ticket = new Ticket();
        ticket.setSubject(ticketRequest.getSubject());
        ticket.setDescription(ticketRequest.getDescription());
        ticket.setPriority(ticketRequest.getPriority());
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setCreatedBy(user);

        Ticket savedTicket = ticketRepository.save(ticket);
        return convertToDto(savedTicket);
    }

    public TicketDTO getTicketById(Long id, String username) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Security check
        boolean isOwner = ticket.getCreatedBy().getId().equals(user.getId());
        boolean isAssignee = ticket.getAssignedTo() != null && ticket.getAssignedTo().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == UserRole.ADMIN;
        boolean isAgent = user.getRole() == UserRole.SUPPORT_AGENT;

        if (!isOwner && !isAssignee && !isAdmin && !isAgent) {
            throw new AccessDeniedException("You do not have permission to view this ticket.");
        }

        return convertToDto(ticket);
    }

    @Transactional
    public CommentDTO addComment(Long ticketId, String content, String username) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + ticketId));
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Security Check
        boolean isOwner = ticket.getCreatedBy().getId().equals(user.getId());
        boolean isAssignee = ticket.getAssignedTo() != null && ticket.getAssignedTo().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == UserRole.ADMIN;

        if (!isOwner && !isAssignee && !isAdmin) {
            throw new AccessDeniedException("You cannot comment on this ticket.");
        }

        Comment comment = new Comment();
        comment.setContent(content);
        comment.setTicket(ticket);
        comment.setAuthor(user);

        Comment savedComment = commentRepository.save(comment);
        return convertCommentToDto(savedComment);
    }

    public List<CommentDTO> getCommentsForTicket(Long ticketId, String username) {
        // First, run getTicketById to perform the security check
        getTicketById(ticketId, username);
        Ticket ticket = ticketRepository.findById(ticketId).get();
        return ticket.getComments().stream().map(this::convertCommentToDto).collect(Collectors.toList());
    }

    @Transactional
    public TicketDTO updateTicketStatus(Long ticketId, TicketStatus newStatus, String username) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + ticketId));
        ticket.setStatus(newStatus);
        Ticket updatedTicket = ticketRepository.save(ticket);
        
        emailService.sendTicketStatusUpdate(updatedTicket);
        return convertToDto(updatedTicket);
    }

    @Transactional
    public TicketDTO assignTicket(Long ticketId, Long agentId, String currentUsername) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + ticketId));
        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new ResourceNotFoundException("Support agent not found with id: " + agentId));

        if (agent.getRole() != UserRole.SUPPORT_AGENT) {
            throw new IllegalArgumentException("User is not a support agent.");
        }

        ticket.setAssignedTo(agent);
        Ticket updatedTicket = ticketRepository.save(ticket);
        
        emailService.sendTicketAssignmentNotification(updatedTicket);
        return convertToDto(updatedTicket);
    }

    public Page<TicketDTO> searchTickets(TicketSearchCriteria criteria, Pageable pageable) {
        Specification<Ticket> spec = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (criteria.getSubject() != null) {
                predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("subject")), "%" + criteria.getSubject().toLowerCase() + "%"));
            }
            if (criteria.getStatus() != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), criteria.getStatus()));
            }
            if (criteria.getPriority() != null) {
                predicates.add(criteriaBuilder.equal(root.get("priority"), criteria.getPriority()));
            }
            if (criteria.getCreatedByUserId() != null) {
                predicates.add(criteriaBuilder.equal(root.get("createdBy").get("id"), criteria.getCreatedByUserId()));
            }
            if (criteria.getAssignedToAgentId() != null) {
                predicates.add(criteriaBuilder.equal(root.get("assignedTo").get("id"), criteria.getAssignedToAgentId()));
            }
            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
        return ticketRepository.findAll(spec, pageable).map(this::convertToDto);
    }
    
    @Transactional
    public void rateTicket(Long ticketId, RatingRequest ratingRequest, String username) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + ticketId));
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (!ticket.getCreatedBy().getId().equals(user.getId())) {
            throw new AccessDeniedException("Only the creator of the ticket can rate it.");
        }

        if (ticket.getStatus() != TicketStatus.RESOLVED && ticket.getStatus() != TicketStatus.CLOSED) {
            throw new IllegalStateException("Ticket must be resolved or closed to be rated.");
        }

        Rating rating = new Rating();
        rating.setTicket(ticket);
        rating.setStars(ratingRequest.getStars());
        rating.setFeedback(ratingRequest.getFeedback());
        ratingRepository.save(rating);
    }
    
    // Admin specific methods
    public Page<TicketDTO> findAllTickets(Pageable pageable) {
        return ticketRepository.findAll(pageable).map(this::convertToDto);
    }

    @Transactional
    public TicketDTO forceAssignTicket(Long ticketId, Long agentId) {
        return assignTicket(ticketId, agentId, "admin-override"); // Use a dummy username for admin actions
    }

    @Transactional
    public TicketDTO forceCloseTicket(Long ticketId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + ticketId));
        ticket.setStatus(TicketStatus.CLOSED);
        Ticket updatedTicket = ticketRepository.save(ticket);
        emailService.sendTicketStatusUpdate(updatedTicket);
        return convertToDto(updatedTicket);
    }
}