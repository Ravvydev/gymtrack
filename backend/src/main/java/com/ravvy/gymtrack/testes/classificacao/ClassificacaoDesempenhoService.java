package com.ravvy.gymtrack.testes.classificacao;

import com.ravvy.gymtrack.avaliacao.enums.DirecaoResultado;
import com.ravvy.gymtrack.avaliacao.enums.TipoDesempenho;
import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import com.ravvy.gymtrack.avaliacao.enums.TipoTesteFisico;
import com.ravvy.gymtrack.shared.exception.RegraDeNegocioExeception;
import com.ravvy.gymtrack.testes.referencia.ReferenciaDesempenho;
import com.ravvy.gymtrack.testes.tabela.desempenho.*;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClassificacaoDesempenhoService {

    public TipoDesempenho classificar(
            TipoTesteFisico tipoTeste,
            TipoSexoBiologico sexo,
            int idade,
            double resultado
    ) {

        if (tipoTeste == null) {
            throw new RegraDeNegocioExeception(
                    "O tipo de teste não pode ser nulo."
            );
        }

        if (sexo == null) {
            throw new RegraDeNegocioExeception(
                    "O sexo biológico não pode ser nulo."
            );
        }

        if (idade < 6 || idade > 17) {
            throw new RegraDeNegocioExeception(
                    "A idade deve estar entre 6 e 17 anos."
            );
        }

        if (resultado < 0) {
            throw new RegraDeNegocioExeception(
                    "O resultado do teste não pode ser negativo."
            );
        }

        ReferenciaDesempenho referencia =
                buscarReferencia(tipoTeste, sexo, idade);

        return classificarResultado(resultado, referencia);
    }

    private TipoDesempenho classificarResultado(
            double resultado,
            ReferenciaDesempenho referencia
    ) {

        if (referencia.direcao() == DirecaoResultado.MENOR_MELHOR) {

            if (resultado <= referencia.excelencia()) {
                return TipoDesempenho.EXCELENCIA;
            }

            if (resultado <= referencia.muitoBom()) {
                return TipoDesempenho.MUITO_BOM;
            }

            if (resultado <= referencia.bom()) {
                return TipoDesempenho.BOM;
            }

            if (resultado <= referencia.razoavel()) {
                return TipoDesempenho.RAZOAVEL;
            }

            return TipoDesempenho.FRACO;
        }

        if (resultado >= referencia.excelencia()) {
            return TipoDesempenho.EXCELENCIA;
        }

        if (resultado >= referencia.muitoBom()) {
            return TipoDesempenho.MUITO_BOM;
        }

        if (resultado >= referencia.bom()) {
            return TipoDesempenho.BOM;
        }

        if (resultado >= referencia.razoavel()) {
            return TipoDesempenho.RAZOAVEL;
        }

        return TipoDesempenho.FRACO;
    }

    private ReferenciaDesempenho buscarReferencia(
            TipoTesteFisico tipoTeste,
            TipoSexoBiologico sexo,
            int idade
    ) {

        List<ReferenciaDesempenho> referencias;

        switch (tipoTeste) {

            case CORRIDA_20_METROS -> referencias = TabelaCorrida20Metros.obter();

            case CORRIDA_6_MINUTOS -> referencias = TabelaCorrida6Minutos.obter();

            case FLEXIBILIDADE -> referencias = TabelaFlexibilidade.obter();

            case ABDOMINAIS_1_MINUTO -> referencias = TabelaAbdominais1Minuto.obter();

            case MEDICINE_BALL_2KG -> referencias = TabelaMedicineBall2Kg.obter();

            case SALTO_HORIZONTAL -> referencias = TabelaSaltoHorizontal.obter();

            case QUADRADO_4X4_METROS -> referencias = TabelaQuadrado4x4Metros.obter();

            default -> throw new RegraDeNegocioExeception(
                    "Tabela de desempenho não cadastrada para o teste: "
                            + tipoTeste
            );
        }

        return referencias.stream()
                .filter(referencia ->
                        referencia.tipoTeste() == tipoTeste
                                && referencia.sexo() == sexo
                                && referencia.idade() == idade
                )
                .findFirst()
                .orElseThrow(() -> new RegraDeNegocioExeception(
                        "Não existe referência de desempenho para "
                                + tipoTeste
                                + ", sexo "
                                + sexo
                                + ", idade "
                                + idade
                ));
    }
}