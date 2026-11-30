package com.nutra.NutraLite.repository;

import com.nutra.NutraLite.model.Nutricionista;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface NutricionistaRepository extends JpaRepository<Nutricionista, Long> {
    Optional<Nutricionista> findByEmailAndSenha(String email, String senha);
    Optional<Nutricionista> findByEmail(String email);
}
