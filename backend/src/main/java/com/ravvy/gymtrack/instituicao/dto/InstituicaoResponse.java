package com.ravvy.gymtrack.instituicao.dto;

import jakarta.validation.constraints.NotBlank;

public record InstituicaoResponse(
        @NotBlank Long id,
        @NotBlank String nome,
        String rede,
        String responsavel,
        @NotBlank String email,
        @NotBlank String telefone,
        @NotBlank String endereco
) {
}
