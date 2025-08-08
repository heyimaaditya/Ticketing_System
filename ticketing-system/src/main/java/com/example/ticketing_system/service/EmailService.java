package com.example.ticketing_system.service;

import com.example.ticketing_system.model.Ticket;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Async
    public void sendTicketStatusUpdate(Ticket ticket) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("noreply@ticketingsystem.com");
            message.setTo(ticket.getCreatedBy().getEmail());
            message.setSubject("Update on your Ticket #" + ticket.getId());
            message.setText(
                    "Hello " + ticket.getCreatedBy().getName() + ",\n\n" +
                            "This is an update on your support ticket '" + ticket.getSubject() + "'.\n" +
                            "The status has been changed to: " + ticket.getStatus() + ".\n\n" +
                            "Thank you,\nThe Support Team"
            );
            mailSender.send(message);
        } catch (Exception e) {
            // Log the exception, 
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

    @Async
    public void sendTicketAssignmentNotification(Ticket ticket) {
        if (ticket.getAssignedTo() == null || ticket.getAssignedTo().getEmail() == null) {
            return; // Can't send if there's no assignee email
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("noreply@ticketingsystem.com");
            message.setTo(ticket.getAssignedTo().getEmail());
            message.setSubject("New Ticket Assigned to You: #" + ticket.getId());
            message.setText(
                    "Hello " + ticket.getAssignedTo().getName() + ",\n\n" +
                            "A new support ticket has been assigned to you.\n" +
                            "Ticket ID: " + ticket.getId() + "\n" +
                            "Subject: " + ticket.getSubject() + "\n\n" +
                            "Please review it at your earliest convenience."
            );
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send assignment email: " + e.getMessage());
        }
    }
}
