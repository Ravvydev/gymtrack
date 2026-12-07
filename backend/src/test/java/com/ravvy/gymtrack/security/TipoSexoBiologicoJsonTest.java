package com.ravvy.gymtrack.security;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ravvy.gymtrack.aluno.entity.Aluno;
import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import com.ravvy.gymtrack.aluno.repository.AlunoRepository;
import com.ravvy.gymtrack.instituicao.entity.Instituicao;
import com.ravvy.gymtrack.professor.entity.Professor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TipoSexoBiologicoJsonTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private SegurancaTestSupport suporte;

    @Autowired
    private AlunoRepository alunoRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private Instituicao instituicao;
    private Professor professor;
    private String tokenAdmin;

    @BeforeEach
    void prepararCenario() {
        suporte.limparBanco();
        tokenAdmin = suporte.tokenPara(suporte.criarAdmin());
        instituicao = suporte.criarInstituicao(1);
        professor = suporte.criarProfessor(1, instituicao);
    }

    // ===== Leitura do JSON (entrada) =====

    @ParameterizedTest
    @ValueSource(strings = {"MASCULINO", "masculino", "Masculino", "mAsCuLiNo"})
    void aceitaMasculinoEmQualquerCaixa(String valor) throws Exception {
        TipoSexoBiologico lido = objectMapper.readValue("\"" + valor + "\"", TipoSexoBiologico.class);
        assertEquals(TipoSexoBiologico.MASCULINO, lido);
    }

    @ParameterizedTest
    @ValueSource(strings = {"FEMININO", "feminino", "Feminino"})
    void aceitaFemininoEmQualquerCaixa(String valor) throws Exception {
        TipoSexoBiologico lido = objectMapper.readValue("\"" + valor + "\"", TipoSexoBiologico.class);
        assertEquals(TipoSexoBiologico.FEMININO, lido);
    }

    @ParameterizedTest
    @ValueSource(strings = {"M", "F", "outro", " Masculino"})
    void rejeitaValoresInvalidos(String valor) {
        assertThrows(JsonProcessingException.class,
                () -> objectMapper.readValue("\"" + valor + "\"", TipoSexoBiologico.class));
    }

    // ===== Escrita do JSON (saída) =====

    @Test
    void saidaContinuaComONomeDoEnum() throws Exception {
        assertEquals("\"MASCULINO\"", objectMapper.writeValueAsString(TipoSexoBiologico.MASCULINO));
    }

    // ===== API real =====

    @Test
    void sexoEmMinusculasEhAceitoESalvoComONomeDoEnum() throws Exception {
        ResultActions resultado = criar("feminino", "sexo.minusculo@teste.com", 6001)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sexo").value("FEMININO"));

        Aluno salvo = alunoRepository.findById(idDaResposta(resultado)).orElseThrow();
        assertEquals(TipoSexoBiologico.FEMININO, salvo.getSexo());
    }

    @Test
    void sexoComORotuloDoFrontEhAceito() throws Exception {
        criar("Masculino", "sexo.rotulo@teste.com", 6002)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sexo").value("MASCULINO"));
    }

    @Test
    void sexoAbreviadoRetorna400() throws Exception {
        criar("M", "sexo.abreviado@teste.com", 6003)
                .andExpect(status().isBadRequest());
    }

    @Test
    void sexoInvalidoRetorna400() throws Exception {
        criar("outro", "sexo.invalido@teste.com", 6004)
                .andExpect(status().isBadRequest());
    }

    // ===== Auxiliares =====

    private ResultActions criar(String sexo, String email, int sequenciaCpf) throws Exception {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("nome", "Aluno Sexo");
        corpo.put("dataNascimento", "10/05/2012");
        corpo.put("sexo", sexo);
        corpo.put("email", email);
        corpo.put("senha", "Senha@1234");
        corpo.put("telefone", "82999990000");
        corpo.put("cpf", SegurancaTestSupport.gerarCpf(sequenciaCpf));
        corpo.put("endereco", enderecoMapa());
        corpo.put("professorId", professor.getId());
        corpo.put("instituicaoId", instituicao.getId());

        return mvc.perform(post("/aluno")
                .header(HttpHeaders.AUTHORIZATION, tokenAdmin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(corpo)));
    }

    private Long idDaResposta(ResultActions resultado) throws Exception {
        String json = resultado.andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(json).get("id").asLong();
    }

    private Map<String, Object> enderecoMapa() {
        Map<String, Object> endereco = new LinkedHashMap<>();
        endereco.put("rua", "Rua Nova");
        endereco.put("bairro", "Centro");
        endereco.put("complemento", "Casa");
        endereco.put("cidade", "Palmeira dos Indios");
        endereco.put("estado", "Alagoas");
        endereco.put("numeroCasa", 200);
        endereco.put("cep", "57608180");
        endereco.put("uf", "AL");
        return endereco;
    }
}