package com.example.ticketing_system.dto;
import com.example.ticketing_system.model.TicketPriority;
import com.example.ticketing_system.model.TicketStatus;
import lombok.Data;

@Data
public class TicketSearchCriteria {
    private String subject;
    private TicketStatus status;
    private TicketPriority priority;
    private Long createdByUserId;
    private Long assignedToAgentId;
}
