package com.nutra.NutraLite.controller;

import com.nutra.NutraLite.model.Consulta;
import com.nutra.NutraLite.model.Nutricionista;
import com.nutra.NutraLite.model.Paciente;
import com.nutra.NutraLite.repository.ConsultaRepository;
import com.nutra.NutraLite.repository.NutricionistaRepository;
import com.nutra.NutraLite.repository.PacienteRepository;
import com.nutra.NutraLite.service.ConsultaService;
import jakarta.servlet.http.HttpSession;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;

@Controller
public class PacienteController {

    private final PacienteRepository pacienteRepository;
    private final NutricionistaRepository nutricionistaRepository;
    private final ConsultaRepository consultaRepository;
    private final ConsultaService consultaService;

    public PacienteController(PacienteRepository pacienteRepository,
                              NutricionistaRepository nutricionistaRepository,
                              ConsultaRepository consultaRepository,
                              ConsultaService consultaService) {
        this.pacienteRepository = pacienteRepository;
        this.nutricionistaRepository = nutricionistaRepository;
        this.consultaRepository = consultaRepository;
        this.consultaService = consultaService;
    }

    public record PacienteResumo(Long id, String nome, String cpf, String idade, String ultimoPeso, String ultimoImc) {}

    @GetMapping("/nutricionista")
    public String listarPacientes(@RequestParam(required = false) String termoBusca,
                                  HttpSession session,
                                  Model model) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }

        List<Paciente> pacientes = (termoBusca != null && !termoBusca.isBlank())
                ? pacienteRepository.findByNutricionistaIdAndNomeContainingIgnoreCaseOrNutricionistaIdAndCpfContaining(
                        nutriId, termoBusca.trim(), nutriId, termoBusca.trim())
                : pacienteRepository.findByNutricionistaIdOrderByNomeAsc(nutriId);

        List<PacienteResumo> resumos = pacientes.stream().map(p -> {
            String idade = p.getDataNascimento() != null
                    ? Period.between(p.getDataNascimento(), LocalDate.now()).getYears() + " anos"
                    : "—";

            List<Consulta> consultas = consultaRepository.findByPacienteIdOrderByDataConsultaDesc(p.getId());
            String ultimoPeso = "—";
            String ultimoImc = "—";
            if (!consultas.isEmpty()) {
                Consulta ultima = consultas.get(0);
                if (ultima.getPeso() != null) {
                    ultimoPeso = String.format("%.1f kg", ultima.getPeso());
                }
                if (ultima.getImc() != null) {
                    ultimoImc = String.format("%.1f", ultima.getImc());
                }
            }
            return new PacienteResumo(p.getId(), p.getNome(), p.getCpf() != null ? p.getCpf() : "", idade, ultimoPeso, ultimoImc);
        }).toList();

        model.addAttribute("pacientes", resumos);
        model.addAttribute("termoBusca", termoBusca != null ? termoBusca : "");
        return "nutricionista";
    }

    @GetMapping("/pacientes/novo")
    public String novoPacienteForm(HttpSession session) {
        if (session.getAttribute("nutriId") == null) {
            return "redirect:/";
        }
        return "novo-paciente";
    }

    @PostMapping("/pacientes/novo")
    public String salvarNovoPaciente(Paciente paciente, HttpSession session) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }
        Nutricionista nutri = nutricionistaRepository.findById(nutriId).orElse(null);
        if (nutri == null) {
            session.invalidate();
            return "redirect:/";
        }
        paciente.setNutricionista(nutri);
        Paciente salvo = pacienteRepository.save(paciente);
        return "redirect:/pacientes/" + salvo.getId();
    }

    @GetMapping("/pacientes/{id}")
    public String perfilPaciente(@PathVariable Long id, HttpSession session, Model model) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }
        Paciente paciente = pacienteRepository.findById(id).orElse(null);
        if (paciente == null || paciente.getNutricionista() == null
                || !paciente.getNutricionista().getId().equals(nutriId)) {
            return "redirect:/nutricionista";
        }

        List<Consulta> consultas = consultaRepository.findByPacienteIdOrderByDataConsultaDesc(id);
        model.addAttribute("paciente", paciente);
        model.addAttribute("consultas", consultas);
        return "perfil-paciente";
    }

    @PostMapping("/pacientes/{id}/editar")
    public String editarPaciente(@PathVariable Long id,
                                 @RequestParam String nome,
                                 @RequestParam String email,
                                 @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dataNascimento,
                                 @RequestParam String cpf,
                                 @RequestParam(required = false) String sexo,
                                 HttpSession session) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }
        pacienteRepository.findById(id).ifPresent(paciente -> {
            if (paciente.getNutricionista() != null && paciente.getNutricionista().getId().equals(nutriId)) {
                paciente.setNome(nome);
                paciente.setEmail(email);
                paciente.setDataNascimento(dataNascimento);
                paciente.setCpf(cpf);
                if (sexo != null && !sexo.isBlank()) {
                    paciente.setSexo(sexo);
                }
                pacienteRepository.save(paciente);
            }
        });
        return "redirect:/pacientes/" + id;
    }

    @PostMapping("/pacientes/{id}/anamnese")
    public String atualizarAnamnese(@PathVariable Long id,
                                    @RequestParam(required = false) String alergias,
                                    @RequestParam(required = false) String historicoDoencas,
                                    @RequestParam(required = false) String habitos,
                                    HttpSession session) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }
        pacienteRepository.findById(id).ifPresent(paciente -> {
            if (paciente.getNutricionista() != null && paciente.getNutricionista().getId().equals(nutriId)) {
                paciente.setAlergias(alergias);
                paciente.setHistoricoDoencas(historicoDoencas);
                paciente.setHabitos(habitos);
                pacienteRepository.save(paciente);
            }
        });
        return "redirect:/pacientes/" + id;
    }

    @PostMapping("/pacientes/{id}/consultas")
    public String registrarConsulta(@PathVariable Long id, Consulta consulta, HttpSession session) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }
        Paciente paciente = pacienteRepository.findById(id).orElse(null);
        if (paciente == null || paciente.getNutricionista() == null
                || !paciente.getNutricionista().getId().equals(nutriId)) {
            return "redirect:/nutricionista";
        }
        consultaService.registrarConsulta(id, consulta);
        return "redirect:/pacientes/" + id;
    }

    @PostMapping("/pacientes/{id}/excluir")
    public String excluirPaciente(@PathVariable Long id, HttpSession session) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }
        pacienteRepository.findById(id).ifPresent(paciente -> {
            if (paciente.getNutricionista() != null && paciente.getNutricionista().getId().equals(nutriId)) {
                pacienteRepository.delete(paciente);
            }
        });
        return "redirect:/nutricionista";
    }
}
