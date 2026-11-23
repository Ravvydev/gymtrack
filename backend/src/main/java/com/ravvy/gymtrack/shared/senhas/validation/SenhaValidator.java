package com.ravvy.gymtrack.shared.senhas.validation;

import com.ravvy.gymtrack.shared.exception.DadosInvalidosException;

public final class SenhaValidator {

    private SenhaValidator() {
    }

    public static void validar(String senha) {

        if (senha == null || senha.isBlank()) {
            throw new DadosInvalidosException("Senha é obrigatória");
        }

        if (senha.length() < 8) {
            throw new DadosInvalidosException("Senha deve possuir pelo menos 8 caracteres");
        }

        if (!senha.matches(".*[A-Z].*")) {
            throw new DadosInvalidosException("Senha deve possuir uma letra maiúscula");
        }

        if (!senha.matches(".*[a-z].*")) {
            throw new DadosInvalidosException("Senha deve possuir uma letra minúscula");
        }

        if (!senha.matches(".*\\d.*")) {
            throw new DadosInvalidosException("Senha deve possuir um número");
        }

        if (!senha.matches(".*[^A-Za-z0-9].*")) {
            throw new DadosInvalidosException("Senha deve possuir um caractere especial");
        }
    }
}