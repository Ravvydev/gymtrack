package com.ravvy.gymtrack.aluno.dto;

import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record AlunoResponse(
        @NotBlank Long id,
        @NotBlank String nome,
        String matricula,
        @NotBlank LocalDate dataNascimento,
        @NotBlank TipoSexoBiologico sexo,
        String turma,
        String turno,
        String status,
        String observacoes,
        @NotBlank String email,
        @NotBlank String telefone,
        @NotBlank String endereco,
        @NotBlank String instituicaoNome,
        String professorNome
) {
}
