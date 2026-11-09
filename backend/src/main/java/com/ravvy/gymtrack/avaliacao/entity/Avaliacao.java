package com.ravvy.gymtrack.avaliacao.entity;

import com.ravvy.gymtrack.aluno.entity.Aluno;
import com.ravvy.gymtrack.professor.entity.Professor;
import com.ravvy.gymtrack.testes.entity.TesteRealizado;
import com.ravvy.gymtrack.avaliacao.enums.TipoClassificacao;
import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "Avaliacao")
public class Avaliacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "aluno_id")
    private Aluno aluno;

    @Column(name = "idade")
    private Integer idade;

    @ManyToOne
    @JoinColumn(name = "professor_id")
    private Professor professor;

    @Enumerated(EnumType.STRING)
    @Column(name = "sexo_Aluno", nullable = false)
    private TipoSexoBiologico sexo;

    @Column(name = "DataDaAvaliacao", nullable = false)
    private LocalDate dataAvaliacao;

    @Column(name = "cidade", length = 100)
    private String cidade;

    @Column(name = "estado", length = 2)
    private String estado;

    @Column(name = "etiqueta_ciclo", length = 80)
    private String etiquetaCiclo;

    @Column(name = "peso",  nullable = false)
    @NotNull
    @Positive
    private Double peso;

    @Column(name = "altura", nullable = false)
    @NotNull
    @Positive
    private Double altura;

    @Column(name = "evergadura",  nullable = false)
    @NotNull
    @Positive
    private Double envergadura;

    @Column(name = "perimetroCintura",  nullable = false)
    @NotNull
    @Positive
    private Double perimetroCintura;

    @Column(name = "IMC", nullable = false)
    @NotNull
    @Positive
    private Double imc;

    @Column(name = "RCE", nullable = false)
    @NotNull
    @Positive
    private Double rce;

    @Enumerated(EnumType.STRING)
    @Column(name = "zona", nullable = false)
    private TipoClassificacao classificacaoImc;

    @Enumerated(EnumType.STRING)
    @Column(name = "classificacao_rce", nullable = false)
    private TipoClassificacao classificacaoRce;

    @Column(name = "adaptada")
    private Boolean adaptada = false;

    @Column(name = "tipo_deficiencia", length = 80)
    private String tipoDeficiencia;

    @Column(name = "detalhes_adaptacao", length = 500)
    private String detalhesAdaptacao;

    @Column(name = "observacoes", length = 500)
    private String observacoes;

    @OneToMany(
            mappedBy = "avaliacao",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<TesteRealizado> testesRealizados = new ArrayList<>();

}
