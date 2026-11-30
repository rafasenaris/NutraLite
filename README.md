# NutraLite — Sistema de Gestão Nutricional Clínica

O **NutraLite** é uma aplicação web desenvolvida para auxiliar nutricionistas no acompanhamento clínico de pacientes, centralizando o cadastro cadastral, a anamnese nutricional, o histórico evolutivo de consultas e o cálculo automatizado de indicadores antropométricos e energéticos (IMC, TMB, GET e distribuição de macronutrientes).

---

## 🎯 Objetivo do Projeto

Oferecer uma ferramenta clínica objetiva, responsiva e intuitiva que substitua planilhas manuais no atendimento nutricional, garantindo precisão nos cálculos metabólicos (equação de Mifflin-St Jeor) e histórico organizado por paciente em ambiente web.

---

## ✨ Funcionalidades Principais

- **Autenticação e Perfil do Nutricionista:**
  - Cadastro de profissionais com validação de e-mail único e registro profissional (CRN).
  - Login com controle de sessão (`HttpSession`), edição de dados cadastrais e atualização segura de senha.
- **Gestão de Pacientes e Anamnese:**
  - Cadastro completo de pacientes vinculados ao nutricionista logado (nome, e-mail, data de nascimento e CPF com máscara).
  - Registro e edição contínua de anamnese clínica (alergias/intolerâncias alimentares, histórico de doenças/patologias e hábitos de vida/rotina).
  - Listagem com busca rápida por nome ou CPF, exibição de idade calculada, último peso e último IMC registrado.
- **Consultas Nutricionais e Cálculos Automatizados:**
  - Modal interativo com preview em tempo real via JavaScript e recálculo definitivo no servidor (Spring Boot).
  - **IMC (Índice de Massa Corporal):** $\text{Peso (kg)} / \text{Altura (m)}^2$.
  - **TMB (Taxa Metabólica Basal — Mifflin-St Jeor):**
    - Masculino: $(10 \times \text{peso}) + (6{,}25 \times \text{altura}_{\text{cm}}) - (5 \times \text{idade}) + 5$
    - Feminino: $(10 \times \text{peso}) + (6{,}25 \times \text{altura}_{\text{cm}}) - (5 \times \text{idade}) - 161$
  - **GET (Gasto Energético Total Ajustado):** $\text{TMB} \times \text{Fator de Atividade} + \text{Ajuste do Objetivo}$ (Déficit $-400\text{ kcal}$, Manutenção $0\text{ kcal}$, Hipertrofia $+300\text{ kcal}$).
  - **Distribuição de Macronutrientes:**
    - **Proteínas:** $1{,}8\text{ g/kg}$ (Déficit e Manutenção) ou $2{,}0\text{ g/kg}$ (Hipertrofia).
    - **Gorduras:** $0{,}7\text{ g/kg}$ (Déficit) ou $0{,}9\text{ g/kg}$ (Manutenção e Hipertrofia).
    - **Carboidratos:** Calorias restantes do GET ajustado divididas por $4\text{ kcal/g}$.
  - Histórico expansível (`<details>`) ordenado cronologicamente da consulta mais recente para a mais antiga.

---

## 🛠️ Tecnologias Utilizadas

| Camada | Tecnologias |
| :--- | :--- |
| **Back-end** | Java, Spring Boot, Spring Web (MVC), Spring Data JPA / Hibernate |
| **Front-end** | HTML5 Semântico, CSS3 Modular, Vanilla JavaScript (ES6+), Thymeleaf |
| **Banco de Dados** | PostgreSQL |
| **Build & Deploy** | Maven (`mvnw`), Docker (`Dockerfile`), Render Cloud |

---

## 🏗️ Arquitetura do Sistema

O projeto adota o padrão arquitetural **MVC (Model-View-Controller)** renderizado no servidor (*Server-Side Rendering* com Thymeleaf):

1. **View (`templates/` e `static/`):** Páginas HTML dinâmicas integradas ao Thymeleaf (`th:*`), estilizadas com folha de estilo única (`style.css`) e enriquecidas por scripts de interface (`main.js`).
2. **Controller (`controller/`):** Recebe as requisições HTTP (`GET` e `POST`), valida a sessão do nutricionista (`HttpSession`), delega regras de negócio aos serviços e retorna o redirecionamento ou template renderizado.
3. **Service (`service/`):** Encapsula a lógica clínica e os cálculos matemáticos de antropometria, gasto energético e macronutrientes, garantindo integridade dos dados independentemente do navegador.
4. **Repository (`repository/`):** Interfaces Spring Data JPA responsáveis pela comunicação e consultas SQL/JPQL no PostgreSQL.
5. **Model (`model/`):** Entidades JPA mapeadas para as tabelas relacionais (`Nutricionista` $1:N$ `Paciente` $1:N$ `Consulta`).

---

## 📁 Estrutura de Diretórios

```text
NutraLite-main/
├── Dockerfile                          # Configuração de container para deploy em produção
├── pom.xml                             # Dependências Maven (Spring Boot, JPA, Thymeleaf, PostgreSQL)
├── mvnw / mvnw.cmd                     # Maven Wrapper para build multiplataforma
└── src/
    └── main/
        ├── java/com/nutra/NutraLite/
        │   ├── NutraLiteApplication.java           # Classe principal (entry point Spring Boot)
        │   ├── controller/
        │   │   ├── AuthController.java             # Login, logout, cadastro e perfil do nutricionista
        │   │   └── PacienteController.java         # CRUD de pacientes, anamnese e registro de consultas
        │   ├── model/
        │   │   ├── Nutricionista.java              # Entidade JPA do profissional
        │   │   ├── Paciente.java                   # Entidade JPA do paciente e anamnese
        │   │   └── Consulta.java                   # Entidade JPA dos registros clínicos e macros
        │   ├── repository/
        │   │   ├── NutricionistaRepository.java    # Acesso a dados de nutricionistas
        │   │   ├── PacienteRepository.java         # Consultas e filtros por nome/CPF
        │   │   └── ConsultaRepository.java         # Histórico de consultas ordenado por data
        │   └── service/
        │       └── ConsultaService.java            # Regras de cálculo (IMC, TMB, GET e macros)
        └── resources/
            ├── application.yaml                    # Configurações de banco de dados, JPA e servidor
            ├── schema.sql                          # Script inicial de estruturação SQL
            ├── static/
            │   ├── css/style.css                   # Identidade visual e layout responsivo
            │   ├── images/nutra-logo.png           # Logotipo oficial da aplicação
            │   └── js/main.js                      # Máscara de CPF, modal e preview de cálculos
            └── templates/
                ├── index.html                      # Tela de login
                ├── cadastro-nutricionista.html     # Cadastro de novo nutricionista
                ├── nutricionista.html              # Painel principal e lista de pacientes
                ├── novo-paciente.html              # Formulário de cadastro de paciente + anamnese
                ├── perfil-paciente.html            # Prontuário, anamnese, histórico e modal de consulta
                └── perfil-nutricionista.html       # Edição cadastral e troca de senha do profissional
```

---

## 🚀 Como Executar Localmente

1. **Pré-requisitos:** Java 17+ instalado e uma instância do PostgreSQL ativa.
2. **Configurar variáveis de ambiente** (ou editar `src/main/resources/application.yaml`) com a URL, usuário e senha do PostgreSQL.
3. **Executar a aplicação via Maven Wrapper:**
   ```bash
   ./mvnw spring-boot:run
   ```
4. **Acessar no navegador:** `http://localhost:8080`