package com.ravvy.gymtrack.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ravvy.gymtrack.aluno.entity.Aluno;
import com.ravvy.gymtrack.aluno.repository.AlunoRepository;
import com.ravvy.gymtrack.instituicao.entity.Instituicao;
import com.ravvy.gymtrack.professor.entity.Professor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DataNascimentoFormatoTest {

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

    // ===== Cadastro =====

    @Test
    void cadastroDeAlunoComDataEmDiaMesAnoRetorna201EDevolveNoMesmoFormato() throws Exception {
        criarAluno("10/05/2012", "data.aluno@teste.com", 7001)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.dataNascimento").value("10/05/2012"));
    }

    @Test
    void cadastroDeProfessorComDataEmDiaMesAnoRetorna201() throws Exception {
        criarProfessor("01/01/1980", "data.professor@teste.com", 7002)
                .andExpect(status().isCreated());
    }

    @Test
    void cadastroDeAlunoComFormatoAntigoRetorna400() throws Exception {
        criarAluno("2012-05-10", "antigo.aluno@teste.com", 7003)
                .andExpect(status().isBadRequest());
    }

    @Test
    void cadastroDeProfessorComFormatoAntigoRetorna400() throws Exception {
        criarProfessor("1980-01-01", "antigo.professor@teste.com", 7004)
                .andExpect(status().isBadRequest());
    }

    @Test
    void dataInexistenteDeveSerRejeitada() throws Exception {
        // 31/02/2012 não existe. Se o Java ajustar para 29/02/2012 em silêncio,
        // este teste falha e mostra o problema (ver orientação na conversa).
        criarAluno("31/02/2012", "inexistente@teste.com", 7005)
                .andExpect(status().isBadRequest());
    }

    // ===== Leitura =====

    @Test
    void consultaDeAlunoDevolveDataEmDiaMesAno() throws Exception {
        Long id = idDaResposta(criarAluno("10/05/2012", "consulta@teste.com", 7006)
                .andExpect(status().isCreated()));

        mvc.perform(get("/aluno/{id}", id)
                        .header(HttpHeaders.AUTHORIZATION, tokenAdmin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dataNascimento").value("10/05/2012"));
    }

    // ===== Dados sensíveis (@Past) =====

    @Test
    void dadosSensiveisComDataValidaAtualizaOBanco() throws Exception {
        Long id = idDaResposta(criarAluno("10/05/2012", "sensivel.ok@teste.com", 7007)
                .andExpect(status().isCreated()));

        dadosSensiveis(id, "15/03/2011").andExpect(status().isNoContent());

        Aluno salvo = alunoRepository.findById(id).orElseThrow();
        assertEquals(LocalDate.of(2011, 3, 15), salvo.getDataNascimento());
    }

    @Test
    void dadosSensiveisComDataFuturaRetorna400() throws Exception {
        Long id = idDaResposta(criarAluno("10/05/2012", "sensivel.futuro@teste.com", 7008)
                .andExpect(status().isCreated()));

        dadosSensiveis(id, "01/01/2999").andExpect(status().isBadRequest());
    }

    @Test
    void dadosSensiveisComFormatoAntigoRetorna400() throws Exception {
        Long id = idDaResposta(criarAluno("10/05/2012", "sensivel.antigo@teste.com", 7009)
                .andExpect(status().isCreated()));

        dadosSensiveis(id, "2011-03-15").andExpect(status().isBadRequest());
    }

    // ===== Auxiliares =====

    private ResultActions criarAluno(String data, String email, int sequenciaCpf) throws Exception {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("nome", "Aluno Data");
        corpo.put("dataNascimento", data);
        corpo.put("sexo", "MASCULINO");
        corpo.put("email", email);
        corpo.put("senha", "Senha@1234");
        corpo.put("telefone", "82999990000");
        corpo.put("cpf", SegurancaTestSupport.gerarCpf(sequenciaCpf));
        corpo.put("endereco", enderecoMapa());
        corpo.put("professorId", professor.getId());
        corpo.put("instituicaoId", instituicao.getId());
        return enviar(post("/aluno"), corpo);
    }

    private ResultActions criarProfessor(String data, String email, int sequenciaCpf) throws Exception {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("nome", "Professor Data");
        corpo.put("dataNascimento", data);
        corpo.put("sexo", "FEMININO");
        corpo.put("cpf", SegurancaTestSupport.gerarCpf(sequenciaCpf));
        corpo.put("telefone", "82999990000");
        corpo.put("email", email);
        corpo.put("senha", "Senha@1234");
        corpo.put("endereco", enderecoMapa());
        corpo.put("instituicaoId", instituicao.getId());
        return enviar(post("/professor"), corpo);
    }

    private ResultActions dadosSensiveis(Long id, String data) throws Exception {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("dataNascimento", data);
        corpo.put("sexo", "FEMININO");
        return enviar(put("/aluno/{id}/dados-sensiveis", id), corpo);
    }

    private ResultActions enviar(org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder requisicao,
                                 Map<String, Object> corpo) throws Exception {
        return mvc.perform(requisicao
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