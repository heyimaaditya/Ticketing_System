package com.example.ticketing_system.repository;

import com.example.ticketing_system.model.Attachment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttachmentRepository extends JpaRepository<Attachment, Long> {
}
