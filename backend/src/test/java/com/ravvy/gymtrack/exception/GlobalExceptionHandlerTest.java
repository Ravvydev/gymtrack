package com.ravvy.gymtrack.exception;

import com.ravvy.gymtrack.shared.exception.GlobalExceptionHandler;
import com.ravvy.gymtrack.shared.exception.RegraDeNegocioExeception;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import com.ravvy.gymtrack.shared.exception.ConflitoNegocioException;
import com.ravvy.gymtrack.shared.exception.DadosInvalidosException;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import com.ravvy.gymtrack.shared.exception.ErroResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class GlobalExceptionHandlerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {

        mockMvc = MockMvcBuilders
                .standaloneSetup(new TestController())
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void deveRetornar404QuandoEntidadeNaoForEncontrada() throws Exception {

        mockMvc.perform(
                        get("/teste/not-found")
                )
                .andExpect(status().isNotFound())
                .andExpect(
                        jsonPath("$.status").value(404)
                )
                .andExpect(
                        jsonPath("$.erro")
                                .value("Recurso não encontrado")
                )
                .andExpect(
                        jsonPath("$.mensagem")
                                .value("Recurso não encontrado para teste")
                )
                .andExpect(
                        jsonPath("$.path")
                                .value("/teste/not-found")
                );
    }

    @Test
    void deveRetornar400QuandoRegraDeNegocioForViolada() throws Exception {

        mockMvc.perform(
                        get("/teste/regra-negocio")
                )
                .andExpect(status().isBadRequest())
                .andExpect(
                        jsonPath("$.status").value(400)
                )
                .andExpect(
                        jsonPath("$.erro")
                                .value("Regra de negócio")
                )
                .andExpect(
                        jsonPath("$.mensagem")
                                .value("Regra de negócio inválida")
                )
                .andExpect(
                        jsonPath("$.path")
                                .value("/teste/regra-negocio")
                );
    }

    @Test
    void deveRetornar400QuandoValidacaoFalhar() throws Exception {

        String json = """
                {
                    "nome": ""
                }
                """;

        mockMvc.perform(
                        post("/teste/validacao")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(json)
                )
                .andExpect(status().isBadRequest())
                .andExpect(
                        jsonPath("$.status").value(400)
                )
                .andExpect(
                        jsonPath("$.erro")
                                .value("Erro de validação")
                )
                .andExpect(
                        jsonPath("$.mensagem")
                                .value(org.hamcrest.Matchers.containsString("nome:"))
                )
                .andExpect(
                        jsonPath("$.path")
                                .value("/teste/validacao")
                );
    }

    @RestController
    @RequestMapping("/teste")
    static class TestController {

        @GetMapping("/not-found")
        public void notFound() {

            throw new EntityNotFoundException(
                    "Recurso não encontrado para teste"
            );
        }

        @GetMapping("/regra-negocio")
        public void regraNegocio() {

            throw new RegraDeNegocioExeception(
                    "Regra de negócio inválida"
            );
        }

        @PostMapping("/validacao")
        public void validacao(
                @RequestBody @Valid TestRequest request
        ) {
        }
    }

    record TestRequest(

            @NotBlank
            String nome

    ) {
    }

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void erroInternoNaoVazaDetalhesDoBanco() {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/aluno/1");
        RuntimeException erro = new RuntimeException(
                "org.hibernate.exception.SQLGrammarException: coluna secreta_x");

        ResponseEntity<ErroResponse> resposta = handler.tratarErroInesperado(erro, request);

        assertEquals(500, resposta.getStatusCode().value());
        String mensagem = resposta.getBody().mensagem();
        assertFalse(mensagem.toLowerCase().contains("hibernate"));
        assertFalse(mensagem.contains("secreta_x"));
        assertEquals("/aluno/1", resposta.getBody().path());
    }

    @Test
    void dadosInvalidosRetorna400ComMensagemDoSistema() {
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/aluno");

        ResponseEntity<ErroResponse> resposta = handler.tratarDadosInvalidos(
                new DadosInvalidosException("CPF inválido"), request);

        assertEquals(400, resposta.getStatusCode().value());
        assertEquals("CPF inválido", resposta.getBody().mensagem());
    }

    @Test
    void conflitoDeNegocioRetorna409() {
        MockHttpServletRequest request = new MockHttpServletRequest("PUT", "/aluno/1/professor/2");

        ResponseEntity<ErroResponse> resposta = handler.tratarConflitoNegocio(
                new ConflitoNegocioException("O aluno já possui professor."), request);

        assertEquals(409, resposta.getStatusCode().value());
    }
}