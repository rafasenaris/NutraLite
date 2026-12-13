package com.nutra.NutraLite.repository;

import com.nutra.NutraLite.model.AlimentoTaco;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlimentoTacoRepository extends JpaRepository<AlimentoTaco, Long> {
    List<AlimentoTaco> findTop20ByNomeContainingIgnoreCaseOrderByNomeAsc(String nome);
}
