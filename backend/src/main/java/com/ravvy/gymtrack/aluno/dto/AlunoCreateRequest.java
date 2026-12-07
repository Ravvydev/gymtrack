package com.ravvy.gymtrack.aluno.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.OptBoolean;
import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import com.ravvy.gymtrack.endereco.dto.EnderecoCreateRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.lang.Nullable;

import java.time.LocalDate;

public record AlunoCreateRequest(

        @NotBlank
        String nome,

        @JsonFormat(
                pattern = "dd/MM/uuuu",
                lenient = OptBoolean.FALSE
        )
        @NotNull
        LocalDate dataNascimento,

        @NotNull
        TipoSexoBiologico sexo,

        @Nullable
        @Size(max = 10)
        String turma,

        @Nullable
        @Size(max = 20)
        String matricula,

        @Nullable
        @Size(max = 20)
        String turno,

        @Nullable
        @Size(max = 500)
        String observacoes,

        @NotBlank
        @Email
        @Size(max = 100)
        String email,

        @NotBlank
        @Size(min = 8, max = 72)
        String senha,

        @NotBlank
        String telefone,

        @NotBlank
        String cpf,

        @NotNull
        @Valid
        EnderecoCreateRequest endereco,

        Long professorId,

        Long instituicaoId

        ) {
}
