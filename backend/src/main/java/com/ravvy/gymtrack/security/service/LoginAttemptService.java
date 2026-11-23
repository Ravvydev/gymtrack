package com.ravvy.gymtrack.security.service;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Conta falhas de login por e-mail e bloqueia temporariamente após várias tentativas erradas.
 * Fica em memória: some ao reiniciar a aplicação e não funciona com várias instâncias.
 */
@Service
public class LoginAttemptService {

    static final int MAX_FALHAS = 5;
    static final Duration DURACAO_BLOQUEIO = Duration.ofMinutes(15);

    private final Map<String, Estado> estados = new ConcurrentHashMap<>();

    private record Estado(int falhas, Instant bloqueadoAte) {
    }

    public boolean estaBloqueado(String email) {
        Estado estado = estados.get(chave(email));
        return estado != null
                && estado.bloqueadoAte() != null
                && Instant.now().isBefore(estado.bloqueadoAte());
    }

    public void registrarFalha(String email) {
        estados.compute(chave(email), (chaveAtual, atual) -> {
            Instant agora = Instant.now();

            boolean bloqueioExpirou = atual != null
                    && atual.bloqueadoAte() != null
                    && !agora.isBefore(atual.bloqueadoAte());

            int falhas = (atual == null || bloqueioExpirou) ? 1 : atual.falhas() + 1;
            Instant bloqueadoAte = falhas >= MAX_FALHAS ? agora.plus(DURACAO_BLOQUEIO) : null;

            return new Estado(falhas, bloqueadoAte);
        });
    }

    public void registrarSucesso(String email) {
        estados.remove(chave(email));
    }

    /**
     * Usado pelos testes, para um teste não herdar as falhas do anterior.
     */
    public void limparTudo() {
        estados.clear();
    }

    private static String chave(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}