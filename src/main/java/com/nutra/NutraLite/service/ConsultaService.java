package com.nutra.NutraLite.service;

import com.nutra.NutraLite.model.Consulta;
import com.nutra.NutraLite.model.Paciente;
import com.nutra.NutraLite.repository.ConsultaRepository;
import com.nutra.NutraLite.repository.PacienteRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;

@Service
public class ConsultaService {

    private final PacienteRepository pacienteRepository;
    private final ConsultaRepository consultaRepository;

    public ConsultaService(PacienteRepository pacienteRepository, ConsultaRepository consultaRepository) {
        this.pacienteRepository = pacienteRepository;
        this.consultaRepository = consultaRepository;
    }

    public Consulta registrarConsulta(Long pacienteId, Consulta dadosForm) {
        Paciente paciente = pacienteRepository.findById(pacienteId)
                .orElseThrow(() -> new IllegalArgumentException("Paciente não encontrado: " + pacienteId));

        LocalDate dataConsulta = dadosForm.getDataConsulta() != null
                ? dadosForm.getDataConsulta()
                : LocalDate.now();

        int idade = 30;
        if (paciente.getDataNascimento() != null) {
            idade = Math.max(0, Period.between(paciente.getDataNascimento(), dataConsulta).getYears());
        }

        double peso = dadosForm.getPeso() != null ? dadosForm.getPeso() : 0.0;
        double altura = dadosForm.getAltura() != null ? dadosForm.getAltura() : 0.0;

        String sexo = (dadosForm.getSexo() != null && !dadosForm.getSexo().isBlank())
                ? dadosForm.getSexo()
                : paciente.getSexo();

        double imc = 0.0;
        if (peso > 0 && altura > 0) {
            imc = Math.round((peso / Math.pow(altura / 100.0, 2)) * 10.0) / 10.0;
        }

        boolean feminino = sexo != null && sexo.trim().toUpperCase().startsWith("F");
        double tmbCalculada = feminino
                ? (10 * peso) + (6.25 * altura) - (5 * idade) - 161
                : (10 * peso) + (6.25 * altura) - (5 * idade) + 5;
        int tmb = (int) Math.round(tmbCalculada);

        double fator = resolverFatorAtividade(dadosForm.getFatorAtividade());
        String objetivo = dadosForm.getObjetivo() != null ? dadosForm.getObjetivo() : "";
        int ajuste = resolverAjusteObjetivo(objetivo);

        int get = (int) Math.round(tmbCalculada * fator + ajuste);

        boolean hipertrofia = isHipertrofia(objetivo);
        boolean emagrecimento = isEmagrecimento(objetivo);

        int proteinas = (int) Math.round(peso * (hipertrofia ? 2.0 : 1.8));
        int gorduras = (int) Math.round(peso * (emagrecimento ? 0.7 : 0.9));
        int carboidratos = (int) Math.max(0, Math.round((get - (proteinas * 4.0) - (gorduras * 9.0)) / 4.0));

        Consulta consulta = new Consulta();
        consulta.setPaciente(paciente);
        consulta.setDataConsulta(dataConsulta);
        consulta.setSexo(sexo);
        consulta.setPeso(peso);
        consulta.setAltura(altura);
        consulta.setFatorAtividade(dadosForm.getFatorAtividade());
        consulta.setObjetivo(objetivo);
        consulta.setImc(imc);
        consulta.setTmb(tmb);
        consulta.setGet(get);
        consulta.setProteinas(proteinas);
        consulta.setCarboidratos(carboidratos);
        consulta.setGorduras(gorduras);
        consulta.setPreferenciasAlimentares(dadosForm.getPreferenciasAlimentares());
        consulta.setPlanoAlimentar(dadosForm.getPlanoAlimentar());

        return consultaRepository.save(consulta);
    }

    private double resolverFatorAtividade(String fatorAtividade) {
        if (fatorAtividade == null) return 1.2;
        String norm = fatorAtividade.toUpperCase();
        if (norm.contains("LEVE")) return 1.375;
        if (norm.contains("MODERAD")) return 1.55;
        if (norm.contains("MUITO") || norm.contains("INTENS")) return 1.725;
        return 1.2;
    }

    private boolean isEmagrecimento(String objetivo) {
        String norm = objetivo.toUpperCase();
        return norm.contains("EMAGREC") || norm.contains("DEFICIT") || norm.contains("DÉFICIT");
    }

    private boolean isHipertrofia(String objetivo) {
        String norm = objetivo.toUpperCase();
        return norm.contains("HIPERTROF") || norm.contains("SUPERAVIT") || norm.contains("SUPERÁVIT");
    }

    private int resolverAjusteObjetivo(String objetivo) {
        if (isEmagrecimento(objetivo)) return -400;
        if (isHipertrofia(objetivo)) return 300;
        return 0;
    }
}
