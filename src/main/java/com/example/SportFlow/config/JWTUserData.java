package com.example.SportFlow.config;

import com.example.SportFlow.Enum.Perfil;
import lombok.Builder;

import java.util.UUID;

@Builder
public record JWTUserData(UUID userId, String email, Perfil perfil) {
}
