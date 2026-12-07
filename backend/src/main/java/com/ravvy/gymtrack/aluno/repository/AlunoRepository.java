package com.ravvy.gymtrack.aluno.repository;

import com.ravvy.gymtrack.aluno.dto.AlunoResponse;
import com.ravvy.gymtrack.aluno.entity.Aluno;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlunoRepository extends JpaRepository<Aluno, Long> {

    boolean existsByIdAndUsuarioId(Long id, Long usuarioId);
    boolean existsByIdAndProfessorUsuarioId(Long id, Long usuarioId);
    boolean existsByIdAndInstituicaoUsuarioId(Long id, Long usuarioId);
    boolean existsByEnderecoId(Long enderecoId);

    Aluno findByMatricula(String matricula);
}
