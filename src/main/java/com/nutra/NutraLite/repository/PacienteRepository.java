package com.nutra.NutraLite.repository;

import com.nutra.NutraLite.model.Paciente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PacienteRepository extends JpaRepository<Paciente, Long> {
    List<Paciente> findByNutricionistaIdOrderByNomeAsc(Long nutricionistaId);
    List<Paciente> findByNutricionistaIdAndNomeContainingIgnoreCaseOrNutricionistaIdAndCpfContaining(
            Long nutriId1, String nome, Long nutriId2, String cpf
    );
}
