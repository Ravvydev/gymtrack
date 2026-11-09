# 📚 Documentação Oficial do Projeto GymTrack

Bem-vindo à documentação técnica e arquitetural do **GymTrack**, plataforma digital para gestão e avaliação física escolar baseada no protocolo oficial do **Projeto Esporte Brasil (PROESP-Br - Versão 2021)**.

---

## 🗂️ Estrutura da Documentação

A pasta `documentacao/` está organizada nas seguintes seções:

```
documentacao/
├── README.md                           <- Este índice geral
├── projeto-gymtrack.pdf                <- Documento base e escopo do projeto
├── diagramas/
│   ├── README.md                       <- Diagrama de Classes UML com Link do Lucidchart e Mermaid
│   └── diagrama-classes.puml           <- Código fonte em PlantUML
├── design/
│   └── prototipos-figma.md             <- Link oficial dos protótipos de interface no Figma
└── proesp-br/
    └── regras-normativas-2021.md       <- Diretrizes, tabelas de corte e regras dos 7 testes motores
```

---

## 🔗 Links Rápidos e Recursos Externos

* 📊 **[Diagrama de Classes UML no Lucidchart](https://lucid.app/lucidchart/8549db76-f646-4ffe-abb5-981b4c3b1f65/edit?viewport_loc=-3848%2C-511%2C8765%2C4917%2C0_0&invitationId=inv_115670aa-2f4e-42b7-a571-4ed82ced9653)**
* 🎨 **[Protótipos de Interface no Figma](https://www.figma.com/design/JXq4A09TBkxgaCDSPu3EJu/Sem-t%C3%ADtulo?node-id=0-1&t=2s8eerDd08MsXrw8-1)**
* 🏛️ **[Portal Oficial PROESP-Br / UFRGS](https://www.ufrgs.br/proesp/)**

---

## 🏗️ Visão Geral da Arquitetura

* **Frontend:** HTML5 semântico, CSS3 moderno (variáveis e responsividade mobile-first) e JavaScript Vanilla modularizado, com armazenamento em `localStorage` e mock de dados para funcionamento 100% autônomo offline.
* **Backend:** Java 17+, Spring Boot 3, Spring Data JPA, Hibernate, PostgreSQL e MapStruct para transferência de dados DTO $\leftrightarrow$ Entidade.
* **Servidor Local de Demonstração:** Node.js HTTP server na porta `3000` via `node server.js`.
