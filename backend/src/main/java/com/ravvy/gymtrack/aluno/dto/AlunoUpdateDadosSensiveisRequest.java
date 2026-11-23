package com.ravvy.gymtrack.aluno.dto;

import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;

import java.time.LocalDate;

public record AlunoUpdateDadosSensiveisRequest(

        @NotNull
        @Past
        LocalDate dataNascimento,

        @NotNull
        TipoSexoBiologico sexo

) {
}
