package com.nutra.NutraLite.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

@Entity
public class Consulta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @DateTimeFormat(pattern = "yyyy-MM-dd")
    private LocalDate dataConsulta;

    private String sexo;

    private Double peso;

    private Double altura;

    private String fatorAtividade;

    private String objetivo;

    private Double imc;

    private Integer tmb;

    private Integer get;

    private Integer proteinas;

    private Integer carboidratos;

    private Integer gorduras;

    @Column(columnDefinition = "TEXT")
    private String preferenciasAlimentares;

    @Column(columnDefinition = "TEXT")
    private String planoAlimentar;

    @ManyToOne
    private Paciente paciente;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDate getDataConsulta() {
        return dataConsulta;
    }

    public void setDataConsulta(LocalDate dataConsulta) {
        this.dataConsulta = dataConsulta;
    }

    public String getSexo() {
        return sexo;
    }

    public void setSexo(String sexo) {
        this.sexo = sexo;
    }

    public Double getPeso() {
        return peso;
    }

    public void setPeso(Double peso) {
        this.peso = peso;
    }

    public Double getAltura() {
        return altura;
    }

    public void setAltura(Double altura) {
        this.altura = altura;
    }

    public String getFatorAtividade() {
        return fatorAtividade;
    }

    public void setFatorAtividade(String fatorAtividade) {
        this.fatorAtividade = fatorAtividade;
    }

    public String getObjetivo() {
        return objetivo;
    }

    public void setObjetivo(String objetivo) {
        this.objetivo = objetivo;
    }

    public Double getImc() {
        return imc;
    }

    public void setImc(Double imc) {
        this.imc = imc;
    }

    public Integer getTmb() {
        return tmb;
    }

    public void setTmb(Integer tmb) {
        this.tmb = tmb;
    }

    public Integer getGet() {
        return get;
    }

    public void setGet(Integer get) {
        this.get = get;
    }

    public Integer getProteinas() {
        return proteinas;
    }

    public void setProteinas(Integer proteinas) {
        this.proteinas = proteinas;
    }

    public Integer getCarboidratos() {
        return carboidratos;
    }

    public void setCarboidratos(Integer carboidratos) {
        this.carboidratos = carboidratos;
    }

    public Integer getGorduras() {
        return gorduras;
    }

    public void setGorduras(Integer gorduras) {
        this.gorduras = gorduras;
    }

    public String getPreferenciasAlimentares() {
        return preferenciasAlimentares;
    }

    public void setPreferenciasAlimentares(String preferenciasAlimentares) {
        this.preferenciasAlimentares = preferenciasAlimentares;
    }

    public String getPlanoAlimentar() {
        return planoAlimentar;
    }

    public void setPlanoAlimentar(String planoAlimentar) {
        this.planoAlimentar = planoAlimentar;
    }

    public Paciente getPaciente() {
        return paciente;
    }

    public void setPaciente(Paciente paciente) {
        this.paciente = paciente;
    }
}
