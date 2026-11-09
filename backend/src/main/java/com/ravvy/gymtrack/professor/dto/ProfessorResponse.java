package com.ravvy.gymtrack.professor.dto;

import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import jakarta.validation.constraints.NotBlank;

public record ProfessorResponse(
        @NotBlank Long id,
        @NotBlank String nome,
        String cref,
        @NotBlank Integer idade,
        @NotBlank String email,
        @NotBlank String telefone,
        @NotBlank TipoSexoBiologico sexo,
        @NotBlank String endereco,
        @NotBlank String instituicaoNome
) {
}
