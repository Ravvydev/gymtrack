package com.ravvy.gymtrack.aluno.dto;

import com.ravvy.gymtrack.endereco.dto.EnderecoCreateRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.lang.Nullable;

public record AlunoUpdateRequest(

        @NotBlank
        @Size(min = 3, max = 100)
        String nome,

        @NotBlank
        @Pattern(regexp = "\\d{10,11}")
        String telefone,

        @NotNull
        @Valid
        EnderecoCreateRequest endereco,

        @Nullable
        @Size(max = 10)
        String turma,

        @Nullable
        @Size(max = 20)
        String matricula

) {
}