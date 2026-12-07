package com.ravvy.gymtrack.security;

import com.ravvy.gymtrack.aluno.entity.Aluno;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SegurancaProfessorTest {

    private static final String ENDERECO_JSON = """
            {"rua":"Rua Nova","bairro":"Centro","complemento":"Casa",
             "cidade":"Palmeira dos Indios","estado":"Alagoas",
             "numeroCasa":200,"cep":"57608180","uf":"AL"}
            """;

    private static final String CORPO_ATUALIZACAO = """
            {"nome":"Professor Atualizado","dataNascimento":"01/01/1980",
             "sexo":"FEMININO","telefone":"82999990000","endereco":%s}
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
    private Professor outroProfessor;
    private Aluno aluno;

    private String tokenAdmin;
    private String tokenProfessor;
    private String tokenOutroProfessor;
    private String tokenAluno;
    private String tokenInstituicao;

    @BeforeEach
    void prepararCenario() {
        suporte.limparBanco();

        tokenAdmin = suporte.tokenPara(suporte.criarAdmin());

        instituicao = suporte.criarInstituicao(1);
        professor = suporte.criarProfessor(1, instituicao);
        outroProfessor = suporte.criarProfessor(2, instituicao);
        aluno = suporte.criarAluno(1, professor, instituicao);

        tokenProfessor = suporte.tokenPara(professor.getUsuario());
        tokenOutroProfessor = suporte.tokenPara(outroProfessor.getUsuario());
        tokenAluno = suporte.tokenPara(aluno.getUsuario());
        tokenInstituicao = suporte.tokenPara(instituicao.getUsuario());
    }

    // ================= Autenticação =================

    @Test
    void semTokenRetorna401() throws Exception {
        mvc.perform(get("/professor/{id}", professor.getId()))
                .andExpect(status().isUnauthorized());
    }

    // ================= GET /professor/{id} =================

    @Test
    void donoVeOProprioCadastro() throws Exception {
        mvc.perform(get("/professor/{id}", professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenProfessor))
                .andExpect(status().isOk());
    }

    @Test
    void outroProfessorNaoVeCadastro() throws Exception {
        mvc.perform(get("/professor/{id}", professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutroProfessor))
                .andExpect(status().isForbidden());
    }

    @Test
    void alunoVinculadoVeOProfessor() throws Exception {
        mvc.perform(get("/professor/{id}", professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAluno))
                .andExpect(status().isOk());
    }

    @Test
    void instituicaoDonaVeProfessor() throws Exception {
        mvc.perform(get("/professor/{id}", professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenInstituicao))
                .andExpect(status().isOk());
    }

    @Test
    void adminVeProfessor() throws Exception {
        mvc.perform(get("/professor/{id}", professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAdmin))
                .andExpect(status().isOk());
    }

    @Test
    void outraInstituicaoNaoVeProfessor() throws Exception {
        Instituicao outra = suporte.criarInstituicao(9);
        String tokenOutra = suporte.tokenPara(outra.getUsuario());

        mvc.perform(get("/professor/{id}", professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutra))
                .andExpect(status().isForbidden());
    }

    // ================= PUT /professor/{id} =================

    @Test
    void donoAtualizaProprioCadastro() throws Exception {
        enviarPut("/professor/" + professor.getId(), tokenProfessor, CORPO_ATUALIZACAO)
                .andExpect(status().isOk());
    }

    @Test
    void outroProfessorNaoAtualizaCadastro() throws Exception {
        enviarPut("/professor/" + professor.getId(), tokenOutroProfessor, CORPO_ATUALIZACAO)
                .andExpect(status().isForbidden());
    }

    @Test
    void alunoNaoAtualizaProfessor() throws Exception {
        enviarPut("/professor/" + professor.getId(), tokenAluno, CORPO_ATUALIZACAO)
                .andExpect(status().isForbidden());
    }

    @Test
    void instituicaoNaoAtualizaProfessorPeloPut() throws Exception {
        enviarPut("/professor/" + professor.getId(), tokenInstituicao, CORPO_ATUALIZACAO)
                .andExpect(status().isForbidden());
    }

    // ================= Senha =================

    @Test
    void donoAlteraPropriaSenha() throws Exception {
        enviarPut("/professor/" + professor.getId() + "/senha", tokenProfessor, CORPO_SENHA)
                .andExpect(status().isNoContent());
    }

    @Test
    void outroProfessorNaoAlteraSenha() throws Exception {
        enviarPut("/professor/" + professor.getId() + "/senha", tokenOutroProfessor, CORPO_SENHA)
                .andExpect(status().isForbidden());
    }

    @Test
    void adminNaoAlteraSenhaDoProfessor() throws Exception {
        // Regra da matriz: senha é só do próprio usuário, nem o ADMIN altera.
        enviarPut("/professor/" + professor.getId() + "/senha", tokenAdmin, CORPO_SENHA)
                .andExpect(status().isForbidden());
    }

    // ================= Exclusão =================

    @Test
    void outroProfessorNaoExclui() throws Exception {
        mvc.perform(delete("/professor/{id}", professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutroProfessor))
                .andExpect(status().isForbidden());
    }

    @Test
    void alunoNaoExcluiProfessor() throws Exception {
        mvc.perform(delete("/professor/{id}", professor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAluno))
                .andExpect(status().isForbidden());
    }

    // ================= Vínculo de aluno (só ADMIN) =================

    @Test
    void professorNaoVinculaAlunoAoProprioCadastro() throws Exception {
        Aluno semProfessor = suporte.criarAluno(5, null, null);

        mvc.perform(put("/professor/{idProfessor}/alunos/{idAluno}",
                        professor.getId(), semProfessor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenProfessor))
                .andExpect(status().isForbidden());
    }

    // ================= Auxiliar =================

    private ResultActions enviarPut(String url, String token, String corpo) throws Exception {
        return mvc.perform(put(url)
                .header(HttpHeaders.AUTHORIZATION, token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo));
    }
}