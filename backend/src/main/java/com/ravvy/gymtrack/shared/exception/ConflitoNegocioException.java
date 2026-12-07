package com.ravvy.gymtrack.shared.exception;

public class ConflitoNegocioException extends RuntimeException {
    public ConflitoNegocioException(String mensagem) {
        super(mensagem);
    }
}