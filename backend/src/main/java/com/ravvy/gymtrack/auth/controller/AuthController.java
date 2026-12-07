package com.ravvy.gymtrack.auth.controller;

import com.ravvy.gymtrack.security.autenticacao.UsuarioAutenticado;
import com.ravvy.gymtrack.security.dto.LoginRequest;
import com.ravvy.gymtrack.security.dto.LoginResponse;
import com.ravvy.gymtrack.security.jwt.JwtService;
import com.ravvy.gymtrack.security.service.LoginAttemptService;
import com.ravvy.gymtrack.shared.exception.ErroResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final LoginAttemptService loginAttemptService;

    public AuthController(AuthenticationManager authenticationManager,
                          JwtService jwtService,
                          LoginAttemptService loginAttemptService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.loginAttemptService = loginAttemptService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody @Valid LoginRequest request,
                                   HttpServletRequest httpRequest) {

        // Checa o bloqueio ANTES da senha: durante o bloqueio, nem a senha correta passa.
        if (loginAttemptService.estaBloqueado(request.email())) {
            return erro(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas",
                    "Muitas tentativas. Tente novamente em alguns minutos.", httpRequest);
        }

        try {
            Authentication autenticacao = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email(), request.senha()));

            loginAttemptService.registrarSucesso(request.email());

            UsuarioAutenticado usuario = (UsuarioAutenticado) autenticacao.getPrincipal();
            String token = jwtService.gerarToken(usuario);

            return ResponseEntity.ok(new LoginResponse(
                    token, "Bearer", jwtService.getExpiracaoSegundos(), usuario.getPapel()));

        } catch (AuthenticationException e) {
            loginAttemptService.registrarFalha(request.email());
            return erro(HttpStatus.UNAUTHORIZED, "Credenciais inválidas",
                    "E-mail ou senha inválidos", httpRequest);
        }
    }

    private ResponseEntity<ErroResponse> erro(HttpStatus status, String titulo,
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