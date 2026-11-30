package com.nutra.NutraLite.controller;

import com.nutra.NutraLite.model.Nutricionista;
import com.nutra.NutraLite.repository.NutricionistaRepository;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Optional;

@Controller
public class AuthController {

    private final NutricionistaRepository nutricionistaRepository;

    public AuthController(NutricionistaRepository nutricionistaRepository) {
        this.nutricionistaRepository = nutricionistaRepository;
    }

    @GetMapping("/")
    public String index() {
        return "index";
    }

    @PostMapping("/login")
    public String login(@RequestParam String login,
                        @RequestParam String senha,
                        HttpSession session,
                        Model model) {
        Optional<Nutricionista> nutri = nutricionistaRepository.findByEmailAndSenha(login, senha);
        if (nutri.isPresent()) {
            session.setAttribute("nutriId", nutri.get().getId());
            return "redirect:/nutricionista";
        }
        model.addAttribute("erro", "E-mail ou senha inválidos.");
        return "index";
    }

    @GetMapping("/cadastro")
    public String cadastroForm() {
        return "cadastro-nutricionista";
    }

    @PostMapping("/cadastro")
    public String cadastrar(Nutricionista nutricionista, Model model) {
        if (nutricionistaRepository.findByEmail(nutricionista.getEmail()).isPresent()) {
            model.addAttribute("erro", "Já existe uma conta cadastrada com este e-mail.");
            return "cadastro-nutricionista";
        }
        nutricionistaRepository.save(nutricionista);
        return "redirect:/";
    }

    @GetMapping("/perfil")
    public String perfil(HttpSession session, Model model) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }
        Nutricionista nutri = nutricionistaRepository.findById(nutriId).orElse(null);
        if (nutri == null) {
            session.invalidate();
            return "redirect:/";
        }
        model.addAttribute("nutricionista", nutri);
        return "perfil-nutricionista";
    }

    @PostMapping("/perfil")
    public String atualizarPerfil(@RequestParam String nome,
                                  @RequestParam String crn,
                                  @RequestParam String email,
                                  HttpSession session) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }
        nutricionistaRepository.findById(nutriId).ifPresent(nutri -> {
            nutri.setNome(nome);
            nutri.setCrn(crn);
            nutri.setEmail(email);
            nutricionistaRepository.save(nutri);
        });
        return "redirect:/perfil";
    }

    @PostMapping("/perfil/senha")
    public String atualizarSenha(@RequestParam String senhaAtual,
                                 @RequestParam String novaSenha,
                                 @RequestParam String confirmarSenha,
                                 HttpSession session) {
        Long nutriId = (Long) session.getAttribute("nutriId");
        if (nutriId == null) {
            return "redirect:/";
        }
        nutricionistaRepository.findById(nutriId).ifPresent(nutri -> {
            if (nutri.getSenha() != null
                    && nutri.getSenha().equals(senhaAtual)
                    && novaSenha != null
                    && novaSenha.equals(confirmarSenha)) {
                nutri.setSenha(novaSenha);
                nutricionistaRepository.save(nutri);
            }
        });
        return "redirect:/perfil";
    }

    @GetMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "redirect:/";
    }
}
