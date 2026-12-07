package com.ravvy.gymtrack.security;

import com.ravvy.gymtrack.instituicao.entity.Instituicao;
import com.ravvy.gymtrack.professor.entity.Professor;
import com.ravvy.gymtrack.security.service.LoginAttemptService;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SegurancaAutenticacaoTest {
    // Criado pelo SegurancaTestSupport.criarAluno(1, ...), com a senha padrão do suporte
    private static final String EMAIL_ALUNO = "aluno1@teste.com";
    private static final String SENHA_ALUNO = "Senha@1234";

    private static final String ENDERECO_JSON = """
            {"rua":"Rua Nova","bairro":"Centro","complemento":"Casa",
             "cidade":"Palmeira dos Indios","estado":"Alagoas",
             "numeroCasa":200,"cep":"57608180","uf":"AL"}
            """;

    @Value("${app.security.jwt.secret}")
    private String segredoBase64;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private SegurancaTestSupport suporte;

    @Autowired
    private LoginAttemptService loginAttemptService;

    private Instituicao instituicao;
    private Professor professor;

    @BeforeEach
    void prepararCenario() {
        suporte.limparBanco();
        loginAttemptService.limparTudo();

        instituicao = suporte.criarInstituicao(1);
        professor = suporte.criarProfessor(1, instituicao);
        suporte.criarAluno(1, professor, instituicao);
    }

    // ================= Login =================

    @Test
    void loginComCredenciaisCorretasRetornaToken() throws Exception {
        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson(EMAIL_ALUNO, SENHA_ALUNO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void loginRespostaNaoExpoeSenhaNemHash() throws Exception {
        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson(EMAIL_ALUNO, SENHA_ALUNO)))
                .andExpect(content().string(not(containsString("$2a$"))))
                .andExpect(content().string(not(containsString(SENHA_ALUNO))));
    }

    @Test
    void loginComSenhaErradaRetorna401() throws Exception {
        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson(EMAIL_ALUNO, "Errada@1234")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginComEmailInexistenteRetorna401() throws Exception {
        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson("naoexiste@teste.com", SENHA_ALUNO)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginSemCamposRetorna400() throws Exception {
        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    // ================= Validação do token =================

    @Test
    void tokenComAssinaturaDeOutraChaveRetorna401() throws Exception {
        SecretKey outraChave = Keys.hmacShaKeyFor(
                "segredo-totalmente-diferente-para-teste-123456".getBytes(StandardCharsets.UTF_8));
        String token = tokenAssinadoCom(outraChave, agoraMenos(0), agoraMais(60), EMAIL_ALUNO);

        mvc.perform(get("/aluno/{id}", alunoId())
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenExpiradoRetorna401() throws Exception {
        SecretKey chave = chaveDoSistema();
        String token = tokenAssinadoCom(chave, agoraMenos(120), agoraMenos(60), EMAIL_ALUNO);

        mvc.perform(get("/aluno/{id}", alunoId())
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenComPrefixoErradoRetorna401() throws Exception {
        String token = tokenAssinadoCom(chaveDoSistema(), agoraMenos(0), agoraMais(60), EMAIL_ALUNO);

        mvc.perform(get("/aluno/{id}", alunoId())
                        .header(HttpHeaders.AUTHORIZATION, "Basic " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void tokenValidoDeEmailInexistenteRetorna401() throws Exception {
        String token = tokenAssinadoCom(chaveDoSistema(), agoraMenos(0), agoraMais(60),
                "fantasma@teste.com");

        mvc.perform(get("/aluno/{id}", alunoId())
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    // ================= Rotas públicas de cadastro =================

    @Test
    void cadastroDeAlunoNaoExigeToken() throws Exception {
        String corpo = """
                {"nome":"Novo Aluno","dataNascimento":"10/05/2012","sexo":"MASCULINO",
                 "email":"novo.aluno@teste.com","senha":"Senha@1234","telefone":"82999990000",
                 "cpf":"%s","endereco":%s,"professorId":%d,"instituicaoId":%d}
                """.formatted(SegurancaTestSupport.gerarCpf(7001), ENDERECO_JSON,
                professor.getId(), instituicao.getId());

        mvc.perform(post("/aluno")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpo))
                .andExpect(status().isCreated());
    }

    @Test
    void cadastroDeProfessorNaoExigeToken() throws Exception {
        String corpo = """
                {"nome":"Novo Professor","cpf":"%s","dataNascimento":"01/01/1980",
                 "sexo":"FEMININO","telefone":"82999990000","email":"novo.prof@teste.com",
                 "senha":"Senha@1234","endereco":%s,"instituicaoId":%d}
                """.formatted(SegurancaTestSupport.gerarCpf(7002), ENDERECO_JSON,
                instituicao.getId());

        mvc.perform(post("/professor")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpo))
                .andExpect(status().isCreated());
    }

    @Test
    void cadastroDeInstituicaoNaoExigeToken() throws Exception {
        String corpo = """
                {"nome":"Nova Instituicao Teste","endereco":%s,"telefone":"82999990000",
                 "email":"nova.inst@teste.com","senha":"Senha@1234"}
                """.formatted(ENDERECO_JSON);

        mvc.perform(post("/instituicao")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(corpo))
                .andExpect(status().isCreated());
    }

    @Test
    void loginComSenhaErradaTrazMensagemClara() throws Exception {
        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson(EMAIL_ALUNO, "Errada@1234")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensagem").value("E-mail ou senha inválidos"));
    }

    @Test
    void depoisDeCincoFalhasBloqueiaMesmoComSenhaCorreta() throws Exception {
        for (int i = 0; i < 5; i++) {
            mvc.perform(post("/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(loginJson(EMAIL_ALUNO, "Errada@1234")))
                    .andExpect(status().isUnauthorized());
        }

        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson(EMAIL_ALUNO, SENHA_ALUNO)))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.mensagem")
                        .value("Muitas tentativas. Tente novamente em alguns minutos."));
    }

    @Test
    void loginCorretoZeraContadorDeFalhas() throws Exception {
        for (int i = 0; i < 4; i++) {
            mvc.perform(post("/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(loginJson(EMAIL_ALUNO, "Errada@1234")))
                    .andExpect(status().isUnauthorized());
        }

        mvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginJson(EMAIL_ALUNO, SENHA_ALUNO)))
                .andExpect(status().isOk());

        // Se o sucesso não tivesse zerado o contador, a quinta falha total cairia aqui e a sexta daria 429.
        for (int i = 0; i < 4; i++) {
            mvc.perform(post("/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(loginJson(EMAIL_ALUNO, "Errada@1234")))
                    .andExpect(status().isUnauthorized());
        }
    }

    // ================= Auxiliares =================

    private String loginJson(String email, String senha) {
        return "{\"email\":\"" + email + "\",\"senha\":\"" + senha + "\"}";
    }

    private Long alunoId() {
        // Id do primeiro aluno criado no cenário: o login não é necessário para este teste
        return suporte.criarAluno(2, professor, instituicao).getId();
    }

    private SecretKey chaveDoSistema() {
        return Keys.hmacShaKeyFor(Decoders.BASE64.decode(segredoBase64));
    }

    private String tokenAssinadoCom(SecretKey chave, Date emissao, Date expiracao, String email) {
        return Jwts.builder()
                .issuer("gymtrack")
                .subject(email)
                .issuedAt(emissao)
                .expiration(expiracao)
                .signWith(chave)
                .compact();
    }

    private static Date agoraMais(int minutos) {
        return new Date(System.currentTimeMillis() + minutos * 60_000L);
    }

    private static Date agoraMenos(int minutos) {
        return new Date(System.currentTimeMillis() - minutos * 60_000L);
    }
}