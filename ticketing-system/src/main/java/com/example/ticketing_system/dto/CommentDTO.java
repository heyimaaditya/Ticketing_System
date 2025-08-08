
package com.example.ticketing_system.dto;
import java.time.LocalDateTime;
import lombok.Data;

@Data
public class CommentDTO {
    private Long id;
    private String content;
    private String authorName;
    private LocalDateTime createdAt;
}