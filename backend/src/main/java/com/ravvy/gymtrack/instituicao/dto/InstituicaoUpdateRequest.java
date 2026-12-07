package com.ravvy.gymtrack.instituicao.dto;

import com.ravvy.gymtrack.endereco.dto.EnderecoCreateRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record InstituicaoUpdateRequest(

        @NotBlank
        @Size(min = 10, max = 100)
        String nome,

        @NotBlank
        @Pattern(regexp = "\\d{10,11}")
        String telefone,

        @NotNull
        @Valid
        EnderecoCreateRequest endereco
) {
}
