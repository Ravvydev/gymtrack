package com.ravvy.gymtrack.security;

import com.ravvy.gymtrack.aluno.entity.Aluno;
import com.ravvy.gymtrack.aluno.repository.AlunoRepository;
import com.ravvy.gymtrack.instituicao.entity.Instituicao;
import com.ravvy.gymtrack.professor.entity.Professor;
import com.ravvy.gymtrack.usuario.enums.PapelUsuario;
import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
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

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;


@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SegurancaAlunoTest {

    private static final String ENDERECO_JSON = """
            {"rua":"Rua Nova","bairro":"Centro","complemento":"Casa",
             "cidade":"Palmeira dos Indios","estado":"Alagoas",
             "numeroCasa":200,"cep":"57608180","uf":"AL"}
            """;

    private static final String CORPO_ATUALIZACAO = """
            {"nome":"Nome Atualizado","telefone":"82999990000","endereco":%s}
            """.formatted(ENDERECO_JSON);

    private static final String CORPO_DADOS_SENSIVEIS = """
            {"dataNascimento":"1990-01-01","sexo":"FEMININO"}
            """;

    private static final String CORPO_SENHA = """
            {"senhaAtual":"Senha@1234","senhaNova":"NovaSenha@123"}
            """;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private SegurancaTestSupport suporte;

    @Autowired
    private AlunoRepository alunoRepository;

    private Aluno aluno;
    private Aluno outroAluno;
    private Aluno alunoSemProfessor;
    private Professor professor;
    private Professor outroProfessor;
    private Instituicao instituicao;

    private String tokenAdmin;
    private String tokenAluno;
    private String tokenOutroAluno;
    private String tokenAlunoSemProfessor;
    private String tokenProfessor;
    private String tokenOutroProfessor;
    private String tokenInstituicao;

    @BeforeEach
    void prepararCenario() {
        suporte.limparBanco();

        tokenAdmin = suporte.tokenPara(suporte.criarAdmin());

        instituicao = suporte.criarInstituicao(1);
        professor = suporte.criarProfessor(1, instituicao);
        outroProfessor = suporte.criarProfessor(2, null);

        aluno = suporte.criarAluno(1, professor, instituicao);
        outroAluno = suporte.criarAluno(2, null, null);
        alunoSemProfessor = suporte.criarAluno(3, null, null);

        tokenAluno = suporte.tokenPara(aluno.getUsuario());
        tokenOutroAluno = suporte.tokenPara(outroAluno.getUsuario());
        tokenAlunoSemProfessor = suporte.tokenPara(alunoSemProfessor.getUsuario());
        tokenProfessor = suporte.tokenPara(professor.getUsuario());
        tokenOutroProfessor = suporte.tokenPara(outroProfessor.getUsuario());
        tokenInstituicao = suporte.tokenPara(instituicao.getUsuario());
    }

    // ================= Autenticação =================

    @Test
    void semTokenRetorna401() throws Exception {
        mvc.perform(get("/aluno/{id}", aluno.getId()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenInvalidoRetorna401() throws Exception {
        mvc.perform(get("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, "Bearer token.invalido.aqui"))
                .andExpect(status().isUnauthorized());
    }

    // ================= GET /aluno/{id} =================

    @Test
    void donoVeOProprioAluno() throws Exception {
        mvc.perform(get("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAluno))
                .andExpect(status().isOk());
    }

    @Test
    void outroAlunoNaoVeAluno() throws Exception {
        mvc.perform(get("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutroAluno))
                .andExpect(status().isForbidden());
    }

    @Test
    void professorVinculadoVeAluno() throws Exception {
        mvc.perform(get("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenProfessor))
                .andExpect(status().isOk());
    }

    @Test
    void professorNaoVinculadoNaoVeAluno() throws Exception {
        mvc.perform(get("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutroProfessor))
                .andExpect(status().isForbidden());
    }

    @Test
    void instituicaoVinculadaVeAluno() throws Exception {
        mvc.perform(get("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenInstituicao))
                .andExpect(status().isOk());
    }

    @Test
    void instituicaoNaoVinculadaNaoVeAluno() throws Exception {
        Instituicao outraInstituicao = suporte.criarInstituicao(9);
        String tokenOutraInstituicao = suporte.tokenPara(outraInstituicao.getUsuario());

        mvc.perform(get("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutraInstituicao))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminVeAluno() throws Exception {
        mvc.perform(get("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAdmin))
                .andExpect(status().isOk());
    }

    @Test
    void respostaNaoExpoeSenhaNemHash() throws Exception {
        mvc.perform(get("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAluno))
                .andExpect(content().string(not(containsString("senhaHash"))))
                .andExpect(content().string(not(containsString("$2a$"))));
    }

    // ================= PUT /aluno/{id} (nome, telefone, endereço) =================

    @Test
    void donoAtualizaProprioCadastro() throws Exception {
        enviarPut("/aluno/" + aluno.getId(), tokenAluno, CORPO_ATUALIZACAO)
                .andExpect(status().isNoContent());

        Aluno recarregado = alunoRepository.findById(aluno.getId()).orElseThrow();
        assertEquals("Nome Atualizado", recarregado.getNome());
    }

    @Test
    void outroAlunoNaoAtualizaCadastro() throws Exception {
        enviarPut("/aluno/" + aluno.getId(), tokenOutroAluno, CORPO_ATUALIZACAO)
                .andExpect(status().isForbidden());
    }

    @Test
    void professorNaoAtualizaCadastroDoAluno() throws Exception {
        enviarPut("/aluno/" + aluno.getId(), tokenProfessor, CORPO_ATUALIZACAO)
                .andExpect(status().isForbidden());
    }

    @Test
    void campoSensivelEnviadoNoPutComumEIgnorado() throws Exception {
        String corpoComDadosSensiveis = """
                {"nome":"Nome Atualizado","telefone":"82999990000",
                 "dataNascimento":"1990-01-01","sexo":"FEMININO","endereco":%s}
                """.formatted(ENDERECO_JSON);

        enviarPut("/aluno/" + aluno.getId(), tokenAluno, corpoComDadosSensiveis)
                .andExpect(status().isNoContent());

        Aluno recarregado = alunoRepository.findById(aluno.getId()).orElseThrow();
        assertEquals(LocalDate.of(2012, 5, 10), recarregado.getDataNascimento());
        assertEquals(TipoSexoBiologico.MASCULINO, recarregado.getSexo());
    }

    // ================= PUT /aluno/{id}/dados-sensiveis =================

    @Test
    void donoNaoAlteraDadosSensiveis() throws Exception {
        enviarPut("/aluno/" + aluno.getId() + "/dados-sensiveis", tokenAluno, CORPO_DADOS_SENSIVEIS)
                .andExpect(status().isForbidden());
    }

    @Test
    void professorVinculadoAlteraDadosSensiveis() throws Exception {
        enviarPut("/aluno/" + aluno.getId() + "/dados-sensiveis", tokenProfessor, CORPO_DADOS_SENSIVEIS)
                .andExpect(status().isNoContent());

        Aluno recarregado = alunoRepository.findById(aluno.getId()).orElseThrow();
        assertEquals(LocalDate.of(1990, 1, 1), recarregado.getDataNascimento());
    }

    @Test
    void professorNaoVinculadoNaoAlteraDadosSensiveis() throws Exception {
        enviarPut("/aluno/" + aluno.getId() + "/dados-sensiveis", tokenOutroProfessor, CORPO_DADOS_SENSIVEIS)
                .andExpect(status().isForbidden());
    }

    @Test
    void adminAlteraDadosSensiveis() throws Exception {
        enviarPut("/aluno/" + aluno.getId() + "/dados-sensiveis", tokenAdmin, CORPO_DADOS_SENSIVEIS)
                .andExpect(status().isNoContent());
    }

    @Test
    void instituicaoNaoAlteraDadosSensiveis() throws Exception {
        enviarPut("/aluno/" + aluno.getId() + "/dados-sensiveis", tokenInstituicao, CORPO_DADOS_SENSIVEIS)
                .andExpect(status().isForbidden());
    }

    // ================= Senha, exclusão e vínculos =================

    @Test
    void outroAlunoNaoAlteraSenha() throws Exception {
        enviarPut("/aluno/" + aluno.getId() + "/senha", tokenOutroAluno, CORPO_SENHA)
                .andExpect(status().isForbidden());
    }

    @Test
    void outroAlunoNaoExclui() throws Exception {
        mvc.perform(delete("/aluno/{id}", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutroAluno))
                .andExpect(status().isForbidden());
    }

    @Test
    void donoVinculaProfessorQuandoNaoTemNenhum() throws Exception {
        mvc.perform(put("/aluno/{id}/professor/{idProfessor}",
                        alunoSemProfessor.getId(), outroProfessor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAlunoSemProfessor))
                .andExpect(status().isNoContent());

        Aluno recarregado = alunoRepository.findById(alunoSemProfessor.getId()).orElseThrow();
        assertEquals(outroProfessor.getId(), recarregado.getProfessor().getId());
    }

    @Test
    void outroAlunoNaoVinculaProfessor() throws Exception {
        mvc.perform(put("/aluno/{id}/professor/{idProfessor}",
                        aluno.getId(), outroProfessor.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutroAluno))
                .andExpect(status().isForbidden());
    }

    @Test
    void outroAlunoNaoDesvinculaProfessor() throws Exception {
        mvc.perform(delete("/aluno/{id}/professor", aluno.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenOutroAluno))
                .andExpect(status().isForbidden());

        Aluno recarregado = alunoRepository.findById(aluno.getId()).orElseThrow();
        assertEquals(professor.getId(), recarregado.getProfessor().getId());
    }

    // ================= Auxiliar =================

    private ResultActions enviarPut(String url, String token, String corpo) throws Exception {
        return mvc.perform(put(url)
                .header(HttpHeaders.AUTHORIZATION, token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(corpo));
    }
}