package com.ravvy.gymtrack.service;

import com.ravvy.gymtrack.testes.classificacao.ClassificacaoImcService;
import com.ravvy.gymtrack.shared.exception.RegraDeNegocioExeception;
import com.ravvy.gymtrack.avaliacao.enums.TipoClassificacao;
import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ClassificacaoImcServiceTest {

    private ClassificacaoImcService service;

    @BeforeEach
    void setUp() {
        service = new ClassificacaoImcService();
    }

    @Test
    void deveClassificarImcAbaixoDoPontoDeCorteComoZonaSaudavel() {

        TipoClassificacao resultado = service.classificar(
                TipoSexoBiologico.MASCULINO,
                12,
                20.0
        );

        assertEquals(
                TipoClassificacao.ZONA_SAUDAVEL,
                resultado
        );
    }

    @Test
    void deveClassificarImcIgualAoPontoDeCorteComoZonaSaudavel() {

        TipoClassificacao resultado = service.classificar(
                TipoSexoBiologico.MASCULINO,
                12,
                22.2
        );

        assertEquals(
                TipoClassificacao.ZONA_SAUDAVEL,
                resultado
        );
    }

    @Test
    void deveClassificarImcAcimaDoPontoDeCorteComoZonaDeRisco() {

        TipoClassificacao resultado = service.classificar(
                TipoSexoBiologico.MASCULINO,
                12,
                22.3
        );

        assertEquals(
                TipoClassificacao.ZONA_DE_RISCO,
                resultado
        );
    }

    @Test
    void deveUsarPontoDeCorteCorretoParaFemininoDe17Anos() {

        TipoClassificacao resultado = service.classificar(
                TipoSexoBiologico.FEMININO,
                17,
                24.1
        );

        assertEquals(
                TipoClassificacao.ZONA_DE_RISCO,
                resultado
        );
    }

    @Test
    void deveClassificarFeminino17AnosNoPontoDeCorteComoSaudavel() {

        TipoClassificacao resultado = service.classificar(
                TipoSexoBiologico.FEMININO,
                17,
                24.0
        );

        assertEquals(
                TipoClassificacao.ZONA_SAUDAVEL,
                resultado
        );
    }

    @Test
    void deveLancarExcecaoQuandoSexoForNulo() {

        assertThrows(
                RegraDeNegocioExeception.class,
                () -> service.classificar(
                        null,
                        12,
                        20.0
                )
        );
    }

    @Test
    void deveLancarExcecaoQuandoIdadeForInvalida() {

        assertThrows(
                RegraDeNegocioExeception.class,
                () -> service.classificar(
                        TipoSexoBiologico.MASCULINO,
                        18,
                        20.0
                )
        );
    }

    @Test
    void deveLancarExcecaoQuandoImcForInvalido() {

        assertThrows(
                RegraDeNegocioExeception.class,
                () -> service.classificar(
                        TipoSexoBiologico.MASCULINO,
                        12,
                        0.0
                )
        );
    }
}