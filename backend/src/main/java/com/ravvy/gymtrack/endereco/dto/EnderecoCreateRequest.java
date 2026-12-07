package com.ravvy.gymtrack.endereco.dto;

import jakarta.validation.constraints.*;

public record EnderecoCreateRequest(

        @NotBlank
        @Size(max = 100)
        String rua,

        @NotBlank
        @Size(max = 100)
        String bairro,

        @Size(max = 50)
        String complemento,

        @NotBlank
        @Size(max = 100)
        String cidade,

        @NotBlank
        @Size(max = 100)
        String estado,

        @NotNull
        @Positive
        Integer numeroCasa,

        @NotBlank
        @Pattern(regexp = "\\d{8}")
        String cep,

        @NotBlank
        @Pattern(regexp = "[A-Za-z]{2}")
        String uf

) {
}