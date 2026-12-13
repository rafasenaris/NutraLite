package com.nutra.NutraLite.controller;

import com.nutra.NutraLite.model.AlimentoTaco;
import com.nutra.NutraLite.repository.AlimentoTacoRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.text.Normalizer;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/alimentos")
public class AlimentoApiController {

    private final AlimentoTacoRepository alimentoTacoRepository;

    public AlimentoApiController(AlimentoTacoRepository alimentoTacoRepository) {
        this.alimentoTacoRepository = alimentoTacoRepository;
    }

    @GetMapping
    public List<AlimentoTaco> buscar(@RequestParam(defaultValue = "") String q) {
        String termoNorm = normalizar(q);
        if (termoNorm.length() < 2) {
            return List.of();
        }

        String[] palavras = termoNorm.split("\\s+");

        return alimentoTacoRepository.findAll().stream()
                .filter(a -> {
                    String nomeNorm = normalizar(a.getNome());
                    for (String p : palavras) {
                        if (!nomeNorm.contains(p)) {
                            return false;
                        }
                    }
                    return true;
                })
                .sorted(Comparator
                        .comparing((AlimentoTaco a) -> !normalizar(a.getNome()).startsWith(palavras[0]))
                        .thenComparing(AlimentoTaco::getNome, String.CASE_INSENSITIVE_ORDER))
                .limit(20)
                .toList();
    }

    private String normalizar(String texto) {
        if (texto == null) return "";
        return Normalizer.normalize(texto.trim().toLowerCase(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .replace(",", " ");
    }
}
