package com.example.ticketing_system.dto;
import com.example.ticketing_system.model.TicketPriority;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TicketRequest {
    @NotEmpty
    private String subject;
    @NotEmpty
    private String description;
    @NotNull
    private TicketPriority priority;
}
