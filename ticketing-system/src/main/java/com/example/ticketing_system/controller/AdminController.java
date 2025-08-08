package com.example.ticketing_system.controller;

import com.example.ticketing_system.dto.TicketDTO;
import com.example.ticketing_system.dto.UserDTO;
import com.example.ticketing_system.model.UserRole;
import com.example.ticketing_system.service.TicketService;
import com.example.ticketing_system.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ADMIN')")
public class AdminController {

    @Autowired
    private UserService userService;

    @Autowired
    private TicketService ticketService;

    // User Management
    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        return ResponseEntity.ok(userService.findAllUsers());
    }

    @PostMapping("/users")
    public ResponseEntity<UserDTO> createUser(@RequestBody UserDTO userDTO) {

        return ResponseEntity.ok(userService.createUser(userDTO));
    }
    
    @PutMapping("/users/{id}/role")
    public ResponseEntity<UserDTO> assignRole(@PathVariable Long id, @RequestParam UserRole role) {
        return ResponseEntity.ok(userService.updateUserRole(id, role));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> removeUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    // Ticket Management
    @GetMapping("/tickets")
    public ResponseEntity<Page<TicketDTO>> getAllTickets(Pageable pageable) {
        return ResponseEntity.ok(ticketService.findAllTickets(pageable));
    }

    @PutMapping("/tickets/{id}/force-assign")
    public ResponseEntity<TicketDTO> forceAssignTicket(@PathVariable Long id, @RequestParam Long agentId) {
        return ResponseEntity.ok(ticketService.forceAssignTicket(id, agentId));
    }

    @PutMapping("/tickets/{id}/force-close")
    public ResponseEntity<TicketDTO> forceCloseTicket(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.forceCloseTicket(id));
    }
}
