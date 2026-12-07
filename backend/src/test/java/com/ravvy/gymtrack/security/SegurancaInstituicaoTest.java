package com.ravvy.gymtrack.security;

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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SegurancaInstituicaoTest {

    private static final String ENDERECO_JSON = """
            {"rua":"Rua Nova","bairro":"Centro","complemento":"Casa",
             "cidade":"Palmeira dos Indios","estado":"Alagoas",
             "numeroCasa":200,"cep":"57608180","uf":"AL"}
            """;

    private static final String CORPO_ATUALIZACAO = """
            {"nome":"Instituicao Atualizada","telefone":"82999990000","endereco":%s}
            """.formatted(ENDERECO_JSON);

    private static final String CORPO_SENHA = """
            {"senhaAtual":"Senha@1234","senhaNova":"NovaSenha@123"}
            """;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private SegurancaTestSupport suporte;

    private Instituicao instituicao;
    private Professor professor;
    private String tokenAdmin;
    private String tokenInstituicao;
    private String tokenProfessor;
    private String tokenAluno;

    @BeforeEach
    void prepararCenario() {
        suporte.limparBanco();

        tokenAdmin = suporte.tokenPara(suporte.criarAdmin());

        instituicao = suporte.criarInstituicao(1);
        professor = suporte.criarProfessor(1, instituicao);
        var aluno = suporte.criarAluno(1, professor, instituicao);

        tokenInstituicao = suporte.tokenPara(instituicao.getUsuario());
        tokenProfessor = suporte.tokenPara(professor.getUsuario());
        tokenAluno = suporte.tokenPara(aluno.getUsuario());
    }

    // ================= Autenticação =================

    @Test
    void semTokenNaoListaInstituicoes() throws Exception {
        mvc.perform(get("/instituicao"))
                .andExpect(status().isUnauthorized());
    }

    // ================= Leitura pública para autenticados =================

    @Test
    void alunoListaInstituicoes() throws Exception {
        mvc.perform(get("/instituicao")
                        .header(HttpHeaders.AUTHORIZATION, tokenAluno))
                .andExpect(status().isOk());
    }

    @Test
    void alunoVeUmaInstituicao() throws Exception {
        mvc.perform(get("/instituicao/{id}", instituicao.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAluno))
                .andExpect(status().isOk());
    }

    // ================= PUT /instituicao/{id} =================

    @Test
    void donaAtualizaProprioCadastro() throws Exception {
        enviarPut("/instituicao/" + instituicao.getId(), tokenInstituicao, CORPO_ATUALIZACAO)
                .andExpect(status().isOk());
    }

    @Test
    void outraInstituicaoNaoAtualiza() throws Exception {
        Instituicao outra = suporte.criarInstituicao(9);
        String tokenOutra = suporte.tokenPara(outra.getUsuario());

        enviarPut("/instituicao/" + instituicao.getId(), tokenOutra, CORPO_ATUALIZACAO)
                .andExpect(status().isForbidden());
    }

    @Test
    void alunoNaoAtualizaInstituicao() throws Exception {
        enviarPut("/instituicao/" + instituicao.getId(), tokenAluno, CORPO_ATUALIZACAO)
                .andExpect(status().isForbidden());
    }

    @Test
    void professorNaoAtualizaInstituicao() throws Exception {
        enviarPut("/instituicao/" + instituicao.getId(), tokenProfessor, CORPO_ATUALIZACAO)
                .andExpect(status().isForbidden());
    }

    // ================= Senha =================

    @Test
    void donaAlteraPropriaSenha() throws Exception {
        enviarPut("/instituicao/" + instituicao.getId() + "/senha", tokenInstituicao, CORPO_SENHA)
                .andExpect(status().isNoContent());
    }

    @Test
    void outraInstituicaoNaoAlteraSenha() throws Exception {
        Instituicao outra = suporte.criarInstituicao(9);
        String tokenOutra = suporte.tokenPara(outra.getUsuario());

        enviarPut("/instituicao/" + instituicao.getId() + "/senha", tokenOutra, CORPO_SENHA)
                .andExpect(status().isForbidden());
    }

    // ================= Exclusão =================

    @Test
    void alunoNaoExcluiInstituicao() throws Exception {
        mvc.perform(delete("/instituicao/{id}", instituicao.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAluno))
                .andExpect(status().isForbidden());
    }

    // ================= Listas de alunos e professores da instituição =================

    @Test
    void donaVeSeusAlunos() throws Exception {
        mvc.perform(get("/instituicao/{id}/alunos", instituicao.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenInstituicao))
                .andExpect(status().isOk());
    }

    @Test
    void donaVeSeusProfessores() throws Exception {
        mvc.perform(get("/instituicao/{id}/professores", instituicao.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenInstituicao))
                .andExpect(status().isOk());
    }

    @Test
    void outraInstituicaoNaoVeAlunos() throws Exception {
        Instituicao outra = suporte.criarInstituicao(9);
        String tokenOutra = suporte.tokenPara(outra.getUsuario());

        mvc.perform(get("/instituicao/{id}/alunos", instituicao.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutra))
                .andExpect(status().isForbidden());
    }

    @Test
    void alunoNaoVeListaDeAlunosDaInstituicao() throws Exception {
        mvc.perform(get("/instituicao/{id}/alunos", instituicao.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAluno))
                .andExpect(status().isForbidden());
    }

    @Test
    void professorNaoVeListaDeProfessoresDaInstituicao() throws Exception {
        mvc.perform(get("/instituicao/{id}/professores", instituicao.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenProfessor))
                .andExpect(status().isForbidden());
    }

    // ================= Vínculos administrativos (só ADMIN) =================

    @Test
    void instituicaoNaoVinculaProfessorPelaRotaAdministrativa() throws Exception {
        mvc.perform(put("/instituicao/{idInstituicao}/professores/{idProfessor}",
                        instituicao.getId(), professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenInstituicao))
                .andExpect(status().isForbidden());
    }

    @Test
    void professorNaoVinculaProfessorPelaRotaAdministrativa() throws Exception {
        mvc.perform(put("/instituicao/{idInstituicao}/professores/{idProfessor}",
                        instituicao.getId(), professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenProfessor))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminVeListaDeAlunosDaInstituicao() throws Exception {
        // Confirma que o ADMIN continua com acesso às listas da instituição.
        mvc.perform(get("/instituicao/{id}/alunos", instituicao.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAdmin))
                .andExpect(status().isOk());
    }

    // ================= Auxiliar =================

    private ResultActions enviarPut(String url, String token, String corpo) throws Exception {
        return mvc.perform(put(url)
                .header(HttpHeaders.AUTHORIZATION, token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo));
    }
}