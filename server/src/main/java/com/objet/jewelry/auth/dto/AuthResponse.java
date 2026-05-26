package com.objet.jewelry.auth.dto;

public record AuthResponse(String token, UserDto user) {
}
