package com.nutra.NutraLite.config;

import com.nutra.NutraLite.model.AlimentoTaco;
import com.nutra.NutraLite.repository.AlimentoTacoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Component
public class TacoDataLoader implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(TacoDataLoader.class);

    private final AlimentoTacoRepository alimentoTacoRepository;
    private final ObjectMapper objectMapper;

    public TacoDataLoader(AlimentoTacoRepository alimentoTacoRepository, ObjectMapper objectMapper) {
        this.alimentoTacoRepository = alimentoTacoRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public void run(String... args) throws Exception {
        if (alimentoTacoRepository.count() > 0) {
            return;
        }

        ClassPathResource resource = new ClassPathResource("data/taco.json");
        try (InputStream is = resource.getInputStream()) {
            JsonNode root = objectMapper.readTree(is);
            List<AlimentoTaco> alimentos = new ArrayList<>();

            if (root.isArray()) {
                for (JsonNode node : root) {
                    String nome = node.path("description").asString("").trim();
                    if (nome.isEmpty()) {
                        continue;
                    }
                    String categoria = node.path("category").asString("").trim();
                    double kcal = parseDoubleSeguro(node.get("energy_kcal"));
                    double prot = parseDoubleSeguro(node.get("protein_g"));
                    double carb = parseDoubleSeguro(node.get("carbohydrate_g"));
                    double gord = parseDoubleSeguro(node.get("lipid_g"));

                    alimentos.add(new AlimentoTaco(nome, categoria, kcal, prot, carb, gord));
                }
            }

            alimentoTacoRepository.saveAll(alimentos);
            log.info("Tabela TACO importada com sucesso: {} alimentos carregados.", alimentos.size());
        }
    }

    private double parseDoubleSeguro(JsonNode node) {
        if (node == null || node.isNull()) {
            return 0.0;
        }
        if (node.isNumber()) {
            return Math.round(node.asDouble() * 10.0) / 10.0;
        }
        String texto = node.asString("").trim().replace(",", ".");
        if (texto.isEmpty() || texto.equalsIgnoreCase("NA") || texto.equalsIgnoreCase("Tr") || texto.equals("*")) {
            return 0.0;
        }
        try {
            return Math.round(Double.parseDouble(texto) * 10.0) / 10.0;
        } catch (NumberFormatException e) {
            return 0.0;
        }
    }
}
