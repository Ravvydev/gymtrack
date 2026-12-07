package com.ravvy.gymtrack.aluno.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import lombok.Getter;

@Getter
public enum TipoSexoBiologico {

    MASCULINO("M"),
    FEMININO("F"),
    ;

    private final String abreviacao;

    TipoSexoBiologico(String abreviacao) {
        this.abreviacao = abreviacao;
    }

    @JsonCreator
    public static TipoSexoBiologico deJson(String valor) {
        if (valor == null) {
            return null;
        }
        for (TipoSexoBiologico tipo : values()) {
            if (tipo.name().equalsIgnoreCase(valor)) {
                return tipo;
            }
        }
        throw new IllegalArgumentException("Sexo inválido: " + valor);
    }
}