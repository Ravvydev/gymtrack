package com.ravvy.gymtrack.testes.entity;

import com.ravvy.gymtrack.avaliacao.entity.Avaliacao;
import com.ravvy.gymtrack.avaliacao.enums.TipoTesteFisico;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "teste_realizado")
public class TesteRealizado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Avaliacao avaliacao;

    @Enumerated(EnumType.STRING)
    private TipoTesteFisico tipoTeste;

    private Double tentativa1;

    private Double tentativa2;

    private Double resultadoObtido;

    private Integer tentativaVencedora;

    private String unidadeMedida;
}
