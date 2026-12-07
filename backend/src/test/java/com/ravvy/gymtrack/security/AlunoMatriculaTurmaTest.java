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

import java.util.LinkedHashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AlunoMatriculaTurmaTest {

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

    // ===== Criação =====

    @Test
    void criarComTurmaEMatriculaValidas() throws Exception {
        criar(corpoCriacao("turma.valida@teste.com", gerarCpf(5001), "3A", "2024001"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.turma").value("3A"))
                .andExpect(jsonPath("$.matricula").value("2024001"));
    }

    @Test
    void criarSemTurmaEMatriculaDeixaCamposNulos() throws Exception {
        Map<String, Object> corpo = corpoCriacao("sem.campos@teste.com", gerarCpf(5002), null, null);

        criar(corpo)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.turma").doesNotExist())
                .andExpect(jsonPath("$.matricula").doesNotExist());
    }

    @Test
    void turmaComMaisDeDezCaracteresRetorna400() throws Exception {
        criar(corpoCriacao("turma.longa@teste.com", gerarCpf(5003), "12345678901", null))
                .andExpect(status().isBadRequest());
    }

    @Test
    void matriculaComMaisDeVinteCaracteresRetorna400() throws Exception {
        criar(corpoCriacao("matricula.longa@teste.com", gerarCpf(5004), null, "123456789012345678901"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void valorVazioNaCriacaoViraNuloNoBanco() throws Exception {
        ResultActions resultado = criar(
                corpoCriacao("vazio.criacao@teste.com", gerarCpf(5005), "   ", ""))
                .andExpect(status().isCreated());

        Long id = idDaResposta(resultado);
        Aluno salvo = alunoRepository.findById(id).orElseThrow();

        assertNull(salvo.getTurma());
        assertNull(salvo.getMatricula());
    }

    // ===== Atualização =====

    @Test
    void updateSemCamposMantemValoresAnteriores() throws Exception {
        Long id = criarAlunoComTurmaEMatricula("update.sem@teste.com", gerarCpf(5006));

        Map<String, Object> corpo = corpoAtualizacao();
        atualizar(id, corpo).andExpect(status().isNoContent());

        Aluno salvo = alunoRepository.findById(id).orElseThrow();
        assertEquals("3A", salvo.getTurma());
        assertEquals("2024001", salvo.getMatricula());
    }

    @Test
    void updateComValoresVaziosMantemValoresAnteriores() throws Exception {
        Long id = criarAlunoComTurmaEMatricula("update.vazio@teste.com", gerarCpf(5007));

        Map<String, Object> corpo = corpoAtualizacao();
        corpo.put("turma", "");
        corpo.put("matricula", "");
        atualizar(id, corpo).andExpect(status().isNoContent());

        Aluno salvo = alunoRepository.findById(id).orElseThrow();
        assertEquals("3A", salvo.getTurma());
        assertEquals("2024001", salvo.getMatricula());
    }

    @Test
    void updateComNovosValoresAtualiza() throws Exception {
        Long id = criarAlunoComTurmaEMatricula("update.novo@teste.com", gerarCpf(5008));

        Map<String, Object> corpo = corpoAtualizacao();
        corpo.put("turma", "4B");
        corpo.put("matricula", "2024002");
        atualizar(id, corpo).andExpect(status().isNoContent());

        Aluno salvo = alunoRepository.findById(id).orElseThrow();
        assertEquals("4B", salvo.getTurma());
        assertEquals("2024002", salvo.getMatricula());
    }

    @Test
    void updateComTurmaMaiorQueDezRetorna400() throws Exception {
        Long id = criarAlunoComTurmaEMatricula("update.longo@teste.com", gerarCpf(5009));

        Map<String, Object> corpo = corpoAtualizacao();
        corpo.put("turma", "12345678901");
        atualizar(id, corpo).andExpect(status().isBadRequest());
    }

    // ===== Auxiliares =====

    private Long criarAlunoComTurmaEMatricula(String email, String cpf) throws Exception {
        ResultActions resultado = criar(corpoCriacao(email, cpf, "3A", "2024001"))
                .andExpect(status().isCreated());
        return idDaResposta(resultado);
    }

    private ResultActions criar(Map<String, Object> corpo) throws Exception {
        return mvc.perform(post("/aluno")
                .header(HttpHeaders.AUTHORIZATION, tokenAdmin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(corpo)));
    }

    private ResultActions atualizar(Long id, Map<String, Object> corpo) throws Exception {
        return mvc.perform(put("/aluno/{id}", id)
                .header(HttpHeaders.AUTHORIZATION, tokenAdmin)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(corpo)));
    }

    private Long idDaResposta(ResultActions resultado) throws Exception {
        String json = resultado.andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(json).get("id").asLong();
    }

    private Map<String, Object> corpoCriacao(String email, String cpf, String turma, String matricula) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("nome", "Aluno Matricula");
        corpo.put("dataNascimento", "10/05/2012");
        corpo.put("sexo", "MASCULINO");
        corpo.put("turma", turma);
        corpo.put("matricula", matricula);
        corpo.put("email", email);
        corpo.put("senha", "Senha@1234");
        corpo.put("telefone", "82999990000");
        corpo.put("cpf", cpf);
        corpo.put("endereco", enderecoMapa());
        corpo.put("professorId", professor.getId());
        corpo.put("instituicaoId", instituicao.getId());
        return corpo;
    }

    private Map<String, Object> corpoAtualizacao() {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("nome", "Nome Atualizado");
        corpo.put("telefone", "82999990000");
        corpo.put("endereco", enderecoMapa());
        return corpo;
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

    private String gerarCpf(int sequencia) {
        return SegurancaTestSupport.gerarCpf(sequencia);
    }
}