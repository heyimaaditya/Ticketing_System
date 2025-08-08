package com.example.ticketing_system.dto;
import com.example.ticketing_system.model.UserRole;
import lombok.Data;

@Data
public class UserDTO {
    private Long id;
    private String name;
    private String email;
    private UserRole role;
}
