package com.example.ticketing_system.model;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
public class Attachment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String fileName;
    private String fileType;
    @Lob
    @Column(columnDefinition = "bytea")
    private byte[] data;
    @ManyToOne
    @JoinColumn(name = "ticket_id", nullable = false)
    private Ticket ticket;
    private LocalDateTime uploadedAt;
    @PrePersist
    protected void onUpload() {
        uploadedAt = LocalDateTime.now();
    }
}
