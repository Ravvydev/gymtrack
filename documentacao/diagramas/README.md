# Diagrama de Classes UML - GymTrack (PROESP-Br 2021)

Este documento contém a modelagem orientada a objetos e o diagrama de classes do sistema **GymTrack**, desenvolvido segundo as diretrizes oficiais do **Projeto Esporte Brasil (PROESP-Br - Versão 2021)**.

---

## 🔗 Link Oficial do Diagrama no Lucidchart

Você pode visualizar e editar o diagrama interativo diretamente no Lucidchart através do link:

👉 **[Acessar Diagrama de Classes no Lucidchart](https://lucid.app/lucidchart/8549db76-f646-4ffe-abb5-981b4c3b1f65/edit?viewport_loc=-3848%2C-511%2C8765%2C4917%2C0_0&invitationId=inv_115670aa-2f4e-42b7-a571-4ed82ced9653)**

> **Link direto:**  
> `https://lucid.app/lucidchart/8549db76-f646-4ffe-abb5-981b4c3b1f65/edit?viewport_loc=-3848%2C-511%2C8765%2C4917%2C0_0&invitationId=inv_115670aa-2f4e-42b7-a571-4ed82ced9653`

---

## 📊 Visualização do Diagrama (Mermaid)

```mermaid
classDiagram
    direction TB

    class Instituicao {
        +Long id
        +String nome
        +String rede
        +String responsavel
        +Email email
        +Telefone telefone
        +String senhaHash
    }

    class Professor {
        +Long id
        +String nome
        +String cref
        +Cpf cpf
        +LocalDate dataNascimento
        +TipoSexoBiologico sexo
        +Email email
        +Telefone telefone
        +String senhaHash
    }

    class Aluno {
        +Long id
        +String nome
        +String matricula
        +LocalDate dataNascimento
        +TipoSexoBiologico sexo
        +String turma
        +String turno
        +String status
        +String observacoes
        +Cpf cpf
        +Email email
        +Telefone telefone
        +String senhaHash
    }

    class Avaliacao {
        +Long id
        +LocalDate dataAvaliacao
        +Integer idade
        +TipoSexoBiologico sexo
        +String cidade
        +String estado
        +String etiquetaCiclo
        +Double peso
        +Double altura
        +Double envergadura
        +Double perimetroCintura
        +Double imc
        +Double rce
        +TipoClassificacao classificacaoImc
        +TipoClassificacao classificacaoRce
        +Boolean adaptada
        +String tipoDeficiencia
        +String detalhesAdaptacao
        +String observacoes
    }

    class TesteRealizado {
        +Long id
        +TipoTesteFisico tipoTeste
        +Double tentativa1
        +Double tentativa2
        +Double resultadoObtido
        +Integer tentativaVencedora
        +String unidadeMedida
    }

    class Endereco {
        +Long id
        +String cep
        +String logradouro
        +String numero
        +String complemento
        +String bairro
        +String cidade
        +String estado
    }

    class TipoSexoBiologico {
        <<enumeration>>
        MASCULINO
        FEMININO
    }

    class TipoClassificacao {
        <<enumeration>>
        ZONA_SAUDAVEL
        ZONA_RISCO
    }

    class TipoDesempenho {
        <<enumeration>>
        FRACO
        RAZOAVEL
        BOM
        MUITO_BOM
        EXCELENCIA
    }

    class TipoTesteFisico {
        <<enumeration>>
        CORRIDA_6_MINUTOS
        CORRIDA_20_METROS
        FLEXIBILIDADE
        ABDOMINAIS_1_MINUTO
        ARREMESSO_MEDICINE_BALL
        SALTO_HORIZONTAL
        QUADRADO_4X4_METROS
    }

    Instituicao "1" o-- "0..*" Professor : vincula
    Instituicao "1" o-- "0..*" Aluno : matricula
    Professor "1" o-- "0..*" Aluno : orienta / avalia
    Professor "1" --> "0..*" Avaliacao : aplica
    Aluno "1" *-- "0..*" Avaliacao : historico
    Avaliacao "1" *-- "1..*" TesteRealizado : contem

    Instituicao "1" --> "1" Endereco : localizacao
    Professor "1" --> "1" Endereco : endereco
    Aluno "1" --> "1" Endereco : endereco

    Aluno --> TipoSexoBiologico
    Avaliacao --> TipoSexoBiologico
    Avaliacao --> TipoClassificacao
    TesteRealizado --> TipoTesteFisico
```

---

## 🏛️ Descrição das Classes do Domínio

### 1. `Instituicao`
Representa a unidade escolar pública (Estadual/Municipal) ou privada.
* **id:** Identificador primário (`Long`).
* **nome:** Razão social ou nome da instituição de ensino.
* **rede:** Esfera administrativa (`Pública Estadual`, `Pública Municipal`, `Privada`).
* **responsavel:** Diretor(a) ou gestor(a) responsável pela instituição.
* **email / telefone:** Contatos oficiais da escola.

### 2. `Professor`
Representa o avaliador oficial ou professor de Educação Física escolar credenciado.
* **cref:** Registro no Conselho Regional de Educação Física (opcional).
* **cpf:** CPF validado do avaliador.
* **instituicao:** Associação com a escola onde leciona.
* **alunos:** Lista de estudantes sob sua orientação pedagógica.

### 3. `Aluno`
Representa o estudante cadastrado para acompanhamento do desenvolvimento motor e saúde.
* **matricula:** Identificador escolar único.
* **dataNascimento / sexo:** Critérios de estratificação obrigatórios pelas normas do PROESP-Br.
* **turma / turno:** Identificação da série escolar e horário de estudo.
* **status:** `Ativo` ou `Pendente`.
* **observacoes:** Registro médico ou necessidades de adaptação (Pág. 34 do Manual PROESP-Br).

### 4. `Avaliacao`
Ficha completa de registro físico-motor do estudante.
* **dataAvaliacao / idade:** Data de realização e idade cronológica no dia do teste.
* **peso / altura / envergadura / perimetroCintura:** Medidas corporais (antropometria).
* **imc / rce:** Índice de Massa Corporal e Relação Cintura-Estatura com classificação automática nas Zonas de Saúde (`Zona Saudável` ou `Zona de Risco`).
* **adaptada / tipoDeficiencia / detalhesAdaptacao:** Protocolos inclusivos PcD (RF33).
* **testesRealizados:** Conjunto dos testes motores aplicados na sessão.

### 5. `TesteRealizado`
Resultado de cada teste motor conforme protocolo de 2 tentativas.
* **tipoTeste:** Um dos 7 testes do PROESP-Br.
* **tentativa1 / tentativa2:** Valores brutos registrados.
* **resultadoObtido:** Melhor marca apurada automaticamente pelo motor de regras.
* **tentativaVencedora:** Identificador de qual tentativa gerou a melhor marca (`1` ou `2`).
* **unidadeMedida:** `m`, `cm`, `s` ou `reps`.

---

## 📦 Arquivo Fonte PlantUML

O arquivo bruto para renderização em ferramentas compatíveis com PlantUML encontra-se em:
* [`diagrama-classes.puml`](./diagrama-classes.puml)
