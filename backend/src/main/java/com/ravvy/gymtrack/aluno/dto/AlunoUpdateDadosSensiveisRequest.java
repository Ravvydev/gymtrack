package com.ravvy.gymtrack.aluno.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.OptBoolean;
import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;

import java.time.LocalDate;

public record AlunoUpdateDadosSensiveisRequest(

        @JsonFormat(
                pattern = "dd/MM/uuuu",
                lenient = OptBoolean.FALSE
        )
        @Past
        @NotNull
        LocalDate dataNascimento,

        @NotNull
        TipoSexoBiologico sexo

) {
}
