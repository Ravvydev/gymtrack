package com.ravvy.gymtrack.avaliacao.dto;

import com.ravvy.gymtrack.testes.dto.ResultadoTesteRequest;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record AvaliacaoCreatedRequest(

        @NotNull
        Long alunoId,

        @NotNull
        Long professorId,

        String cidade,

        String estado,

        String etiquetaCiclo,

        @NotNull
        @Positive
        Double peso,

        @NotNull
        @Positive
        Double altura,

        @NotNull
        @Positive
        Double envergadura,

        @NotNull
        @Positive
        Double perimetroCintura,

        Boolean adaptada,

        String tipoDeficiencia,

        String detalhesAdaptacao,

        String observacoes,

        @NotNull
        List<ResultadoTesteRequest> testesRealizados

) {
}
