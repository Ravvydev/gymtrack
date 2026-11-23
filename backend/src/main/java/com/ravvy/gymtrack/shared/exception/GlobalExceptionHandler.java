package com.ravvy.gymtrack.shared.exception;

import jakarta.persistence.EntityNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.time.LocalDateTime;
import java.util.stream.Collectors;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    // ===== Erros de negócio: mensagens escritas por nós, seguras para mostrar =====

    @ExceptionHandler(EntityNotFoundException.class)
    public ResponseEntity<ErroResponse> tratarEntityNotFound(
            EntityNotFoundException exception, HttpServletRequest request) {
        return resposta(HttpStatus.NOT_FOUND, "Recurso não encontrado", exception.getMessage(), request);
    }

    @ExceptionHandler(RegraDeNegocioExeception.class)
    public ResponseEntity<ErroResponse> tratarRegraDeNegocio(
            RegraDeNegocioExeception exception, HttpServletRequest request) {
        return resposta(HttpStatus.BAD_REQUEST, "Regra de negócio", exception.getMessage(), request);
    }

    @ExceptionHandler(DadosInvalidosException.class)
    public ResponseEntity<ErroResponse> tratarDadosInvalidos(
            DadosInvalidosException exception, HttpServletRequest request) {
        return resposta(HttpStatus.BAD_REQUEST, "Dados inválidos", exception.getMessage(), request);
    }

    @ExceptionHandler(ConflitoNegocioException.class)
    public ResponseEntity<ErroResponse> tratarConflitoNegocio(
            ConflitoNegocioException exception, HttpServletRequest request) {
        return resposta(HttpStatus.CONFLICT, "Conflito", exception.getMessage(), request);
    }

    @ExceptionHandler(SenhaAtualIncorretaException.class)
    public ResponseEntity<ErroResponse> tratarSenhaAtualIncorreta(
            SenhaAtualIncorretaException exception, HttpServletRequest request) {
        return resposta(HttpStatus.BAD_REQUEST, "Senha atual incorreta", exception.getMessage(), request);
    }

    @ExceptionHandler(EmailDuplicadoException.class)
    public ResponseEntity<ErroResponse> tratarEmailDuplicado(
            EmailDuplicadoException exception, HttpServletRequest request) {
        return resposta(HttpStatus.CONFLICT, "E-mail duplicado", exception.getMessage(), request);
    }

    // Violação de constraint do banco (CPF repetido, por exemplo). Mensagem fixa: o texto do banco não é mostrado.
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErroResponse> tratarViolacaoIntegridade(
            DataIntegrityViolationException exception, HttpServletRequest request) {
        return resposta(HttpStatus.CONFLICT, "Conflito de dados",
                "Não foi possível salvar os dados devido a um conflito de integridade.", request);
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException exception, HttpHeaders headers,
            HttpStatusCode status, WebRequest request) {

        String mensagem = exception.getBindingResult().getFieldErrors().stream()
                .map(erro -> erro.getField() + ": " + erro.getDefaultMessage())
                .collect(Collectors.joining("; "));

        String path = request instanceof ServletWebRequest swr
                ? swr.getRequest().getRequestURI()
                : "";

        ErroResponse erro = new ErroResponse(
                LocalDateTime.now(),
                HttpStatus.BAD_REQUEST.value(),
                "Erro de validação",
                mensagem,
                path
        );

        return new ResponseEntity<Object>(erro, headers, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErroResponse> tratarAcessoNegado(
            AccessDeniedException exception, HttpServletRequest request) {
        return resposta(HttpStatus.FORBIDDEN, "Acesso negado",
                "Você não tem permissão para esta ação.", request);
    }

    // ===== Erros do Spring MVC (JSON malformado, rota inexistente etc.) =====
    // Sobrescrevemos o método base para usar o nosso formato e NÃO o getMessage() do Spring.

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception ex, Object body, HttpHeaders headers,
            HttpStatusCode statusCode, WebRequest request) {

        String path = request instanceof ServletWebRequest swr
                ? swr.getRequest().getRequestURI()
                : "";

        ErroResponse erro = new ErroResponse(
                LocalDateTime.now(),
                statusCode.value(),
                "Erro na requisição",
                textoPadrao(statusCode.value()),
                path
        );

        return new ResponseEntity<Object>(erro, headers, statusCode);
    }

    private String textoPadrao(int status) {
        return switch (status) {
            case 400 -> "Requisição inválida.";
            case 404 -> "Recurso não encontrado.";
            case 405 -> "Método não permitido para esta rota.";
            case 415 -> "Tipo de conteúdo não suportado.";
            default -> "Não foi possível processar a requisição.";
        };
    }

    // ===== Qualquer outra exceção: é erro nosso, então 500 genérico e detalhe só no log =====

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErroResponse> tratarErroInesperado(
            Exception exception, HttpServletRequest request) {

        log.error("Erro inesperado em {} {}", request.getMethod(), request.getRequestURI(), exception);

        return resposta(HttpStatus.INTERNAL_SERVER_ERROR, "Erro interno",
                "Ocorreu um erro inesperado. Tente novamente mais tarde.", request);
    }

    // ===== Helper: monta a resposta no mesmo formato para todos os casos =====

    private ResponseEntity<ErroResponse> resposta(HttpStatus status, String titulo,
                                                  String mensagem, HttpServletRequest request) {
        ErroResponse erro = new ErroResponse(
                LocalDateTime.now(),
                status.value(),
                titulo,
                mensagem,
                request.getRequestURI()
        );
        return ResponseEntity.status(status).body(erro);
    }
}