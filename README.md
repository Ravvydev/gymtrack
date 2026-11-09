# ⚡ GymTrack - Sistema de Gestão e Avaliação Física Escolar

> Implementação oficial dos protocolos e tabelas normativas do **Projeto Esporte Brasil (PROESP-Br - Versão 2021)**  
> Autores: Anelise Reis Gaya, Adroaldo Gaya, Augusto Pedretti e Júlio Mello (UFRGS / CNPq).

---

## 📂 Estrutura do Repositório

```text
gymtrack/
├── backend/                       <- API Spring Boot (Java 17, JPA, Hibernate, PostgreSQL)
│   ├── src/main/java/com/ravvy/gymtrack/
│   │   ├── aluno/                 <- Módulo de Estudantes
│   │   ├── professor/             <- Módulo de Docentes e Avaliadores
│   │   ├── instituicao/           <- Módulo de Escolas e Redes de Ensino
│   │   ├── avaliacao/             <- Fichas de Avaliação Física e Antropometria
│   │   ├── testes/                <- Bateria dos 7 Testes Motores e Classificações
│   │   ├── relatorio/             <- Emissão de Relatórios e Laudos
│   │   └── shared/                <- Value Objects (Cpf, Email, Telefone) e Exceções
│   └── pom.xml
│
├── frontend/                      <- Interface Web Responsiva
│   ├── assets/
│   │   ├── css/                   <- Folhas de estilo compartilhadas (main.css, etc.)
│   │   └── js/                    <- storage.js (Motor de Regras PROESP-Br)
│   └── pages/
│       ├── Alunos/                <- Gestão de Alunos e Perfil com Comparador
│       ├── Avaliacao/             <- Ficha de Avaliação com Seleção de Professor e 2 Tentativas
│       ├── Cadastro/              <- Criação de Conta (Professor ou Aluno)
│       ├── Dashboard/             <- Painel Geral com Métricas e Zonas de Saúde
│       ├── Gestao/                <- Gestão Escolar (Instituições e Docentes)
│       ├── Guia/                  <- Manual Digital do PROESP-Br 2021
│       ├── Historico/             <- Tabela Geral com Exportação CSV/Excel
│       ├── login/                 <- Acesso ao Sistema
│       └── onboarding/            <- Onboarding Interativo Personalizado com CTAs
│
├── documentacao/                  <- Documentação Técnica e Diagramas
│   ├── README.md                  <- Índice da documentação
│   ├── projeto-gymtrack.pdf       <- Documento descritivo do projeto
│   ├── diagramas/                 <- Diagrama de Classes UML (Lucidchart, Mermaid, PlantUML)
│   ├── design/                    <- Links e especificações dos protótipos Figma
│   └── proesp-br/                 <- Normas, pontos de corte e testes PROESP-Br 2021
│
├── server.js                      <- Servidor local para execução do frontend (Porta 3000)
└── README.md                      <- Este arquivo
```

---

## 🚀 Como Executar o Frontend

1. Certifique-se de ter o **Node.js** instalado.
2. Na raiz do projeto, execute:
   ```bash
   node server.js
   ```
3. Abra seu navegador em:
   ```text
   http://localhost:3000
   ```

### 📍 Atalhos das Telas Principais
* **Dashboard:** `http://localhost:3000/frontend/pages/Dashboard/Dashboard.html`
* **Cadastro (Novo Usuário):** `http://localhost:3000/frontend/pages/Cadastro/cadastro.html`
* **Onboarding Oficial:** `http://localhost:3000/frontend/pages/onboarding/index.html?forcar=true`
* **Gestão de Alunos:** `http://localhost:3000/frontend/pages/Alunos/alunos.html`
* **Gestão Escolar (Instituições/Professores):** `http://localhost:3000/frontend/pages/Gestao/gestao.html`
* **Nova Avaliação Física:** `http://localhost:3000/frontend/pages/Avaliacao/avaliacao.html`
* **Histórico de Avaliações:** `http://localhost:3000/frontend/pages/Historico/historico.html`
* **Manual PROESP-Br:** `http://localhost:3000/frontend/pages/Guia/guia.html`

---

## 📌 Documentação e Diagramas

* 📊 **Diagrama de Classes UML (Lucidchart):** [Acessar no Lucidchart](https://lucid.app/lucidchart/8549db76-f646-4ffe-abb5-981b4c3b1f65/edit?viewport_loc=-3848%2C-511%2C8765%2C4917%2C0_0&invitationId=inv_115670aa-2f4e-42b7-a571-4ed82ced9653)
* 🎨 **Protótipos de Telas (Figma):** [Acessar no Figma](https://www.figma.com/design/JXq4A09TBkxgaCDSPu3EJu/Sem-t%C3%ADtulo?node-id=0-1&t=2s8eerDd08MsXrw8-1)
* 📖 Mais detalhes em [`documentacao/`](./documentacao/README.md).
