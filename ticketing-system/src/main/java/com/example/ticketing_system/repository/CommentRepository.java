package com.example.ticketing_system.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.ticketing_system.model.Comment;

public interface CommentRepository extends JpaRepository<Comment, Long> {}
