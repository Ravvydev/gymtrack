package com.ravvy.gymtrack.security;

import com.ravvy.gymtrack.endereco.entity.Endereco;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SegurancaEnderecoTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private SegurancaTestSupport suporte;

    private Endereco endereco;
    private String tokenAdmin;
    private String tokenAluno;

    @BeforeEach
    void prepararCenario() {
        suporte.limparBanco();

        endereco = suporte.criarEndereco();
        tokenAdmin = suporte.tokenPara(suporte.criarAdmin());

        Instituicao instituicao = suporte.criarInstituicao(1);
        Professor professor = suporte.criarProfessor(1, instituicao);
        tokenAluno = suporte.tokenPara(suporte.criarAluno(1, professor, instituicao).getUsuario());
    }

    @Test
    void semTokenNaoVeEndereco() throws Exception {
        mvc.perform(get("/endereco/{id}", endereco.getId()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void alunoNaoVeEndereco() throws Exception {
        mvc.perform(get("/endereco/{id}", endereco.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAluno))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminVeEndereco() throws Exception {
        mvc.perform(get("/endereco/{id}", endereco.getId())
                        .header(HttpHeaders.AUTHORIZATION, tokenAdmin))
                .andExpect(status().isOk());
    }

    @Test
    void postEnderecoSemTokenNaoEPublico() throws Exception {
        // Só passa se a rota POST /endereco tiver sido removida e o permitAll
        // correspondente saído do SecurityConfig. Se este teste falhar com 201,
        // a remoção ainda não foi feita.
        mvc.perform(post("/endereco")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isUnauthorized());
    }
}