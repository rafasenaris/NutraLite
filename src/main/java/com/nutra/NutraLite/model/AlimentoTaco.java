package com.nutra.NutraLite.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "alimento_taco")
public class AlimentoTaco {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    private String categoria;

    private Double kcal100g;

    private Double prot100g;

    private Double carb100g;

    private Double gord100g;

    public AlimentoTaco() {
    }

    public AlimentoTaco(String nome, String categoria, Double kcal100g, Double prot100g, Double carb100g, Double gord100g) {
        this.nome = nome;
        this.categoria = categoria;
        this.kcal100g = kcal100g;
        this.prot100g = prot100g;
        this.carb100g = carb100g;
        this.gord100g = gord100g;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
    }

    public Double getKcal100g() {
        return kcal100g;
    }

    public void setKcal100g(Double kcal100g) {
        this.kcal100g = kcal100g;
    }

    public Double getProt100g() {
        return prot100g;
    }

    public void setProt100g(Double prot100g) {
        this.prot100g = prot100g;
    }

    public Double getCarb100g() {
        return carb100g;
    }

    public void setCarb100g(Double carb100g) {
        this.carb100g = carb100g;
    }

    public Double getGord100g() {
        return gord100g;
    }

    public void setGord100g(Double gord100g) {
        this.gord100g = gord100g;
    }
}
