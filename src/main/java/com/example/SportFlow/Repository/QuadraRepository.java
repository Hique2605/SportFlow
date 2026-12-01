package com.example.SportFlow.Repository;

import com.example.SportFlow.Entity.Quadra;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface QuadraRepository extends JpaRepository<Quadra, UUID> {

    @Query(value = "SELECT id FROM quadra WHERE id = :id FOR UPDATE", nativeQuery = true)
    Optional<UUID> travarParaReserva(@Param("id") UUID id);
}
