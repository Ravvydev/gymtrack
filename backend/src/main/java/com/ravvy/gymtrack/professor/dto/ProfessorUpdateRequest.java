package com.ravvy.gymtrack.professor.dto;

import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import com.ravvy.gymtrack.endereco.dto.EnderecoCreateRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record ProfessorUpdateRequest(

        @NotBlank
        @Size(min = 3, max = 100)
        String nome,

        @NotNull
        @Past
        LocalDate dataNascimento,

        @NotNull
        TipoSexoBiologico sexo,

        @NotBlank
        @Pattern(regexp = "\\d{10,11}")
        String telefone,

        @NotNull
        @Valid
        EnderecoCreateRequest endereco
) {
}