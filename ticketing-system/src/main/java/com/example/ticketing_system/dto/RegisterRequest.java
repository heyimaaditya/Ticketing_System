package com.example.ticketing_system.dto;
import com.example.ticketing_system.model.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotEmpty
    private String name;
    @NotEmpty @Email
    private String email;
    @NotEmpty @Size(min = 6)
    private String password;
    @NotNull
    private UserRole role;
}