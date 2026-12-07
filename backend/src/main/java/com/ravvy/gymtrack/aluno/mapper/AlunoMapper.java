package com.ravvy.gymtrack.aluno.mapper;

import com.ravvy.gymtrack.aluno.dto.AlunoCreateRequest;
import com.ravvy.gymtrack.aluno.dto.AlunoResponse;
import com.ravvy.gymtrack.aluno.dto.AlunoUpdateRequest;
import com.ravvy.gymtrack.aluno.entity.Aluno;
import com.ravvy.gymtrack.endereco.mapper.EnderecoMapper;
import com.ravvy.gymtrack.instituicao.entity.Instituicao;
import com.ravvy.gymtrack.professor.entity.Professor;
import com.ravvy.gymtrack.shared.util.Cpf;
import com.ravvy.gymtrack.shared.util.Email;
import com.ravvy.gymtrack.shared.util.Telefone;
import com.ravvy.gymtrack.usuario.entity.Usuario;
import org.mapstruct.*;

@Mapper(
        componentModel = "spring",
        uses = EnderecoMapper.class
)
public interface AlunoMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "avaliacoes", ignore = true)

    @Mapping(source = "request.nome", target = "nome")
    @Mapping(source = "request.sexo", target = "sexo")
    @Mapping(source = "request.dataNascimento", target = "dataNascimento")
    @Mapping(source = "request.turno", target = "turno")
    @Mapping(source = "request.observacoes", target = "observacoes")
    @Mapping(target = "status", constant = "Ativo")
    @Mapping(source = "request.endereco", target = "endereco")
    @Mapping(source = "request.turma", target = "turma", qualifiedByName = "opcionalParaNulo")
    @Mapping(source = "request.matricula", target = "matricula", qualifiedByName = "opcionalParaNulo")
    @Mapping(source = "professor", target = "professor")
    @Mapping(source = "instituicao", target = "instituicao")
    @Mapping(source = "cpf", target = "cpf")
    @Mapping(source = "usuario", target = "usuario")

    @Mapping(
            source = "request.telefone",
            target = "telefone",
            qualifiedByName = "toTelefone"
    )
    Aluno toEntity(AlunoCreateRequest request,
                   Professor professor,
                   Instituicao instituicao,
                   Cpf cpf,
                   Usuario usuario);

    @Mapping(source = "telefone.numero", target = "telefone")
    @Mapping(source = "endereco.localizacao", target = "endereco")
    @Mapping(source = "instituicao.nome", target = "instituicaoNome")
    @Mapping(source = "professor.nome", target = "professorNome")
    @Mapping(source = "aluno.usuario.email", target = "email")
    @Mapping(source = "usuario.papel", target = "papel")
    AlunoResponse toResponse(Aluno aluno);

    @Mapping(source = "request.nome", target = "nome")
    @Mapping(
            source = "request.telefone",
            target = "telefone",
            qualifiedByName = "toTelefone"
    )
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "matricula", ignore = true)
    @Mapping(target = "turma", ignore = true)
    @Mapping(target = "turno", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "observacoes", ignore = true)
    @Mapping(target = "avaliacoes", ignore = true)
    @Mapping(target = "cpf", ignore = true)
    @Mapping(target = "usuario", ignore = true)
    @Mapping(target = "sexo", ignore = true)
    @Mapping(target = "dataNascimento", ignore = true)
    @Mapping(target = "professor", ignore = true)
    @Mapping(target = "instituicao", ignore = true)
    void updateEntity(
            @MappingTarget Aluno aluno,
            AlunoUpdateRequest request);

    default String EmailtoString(Email emailClass) {
        return emailClass.toString();
    }

    @Named("toTelefone")
    default Telefone toTelefone(String numero) {
        return new Telefone(numero);
    }

    @Named("opcionalParaNulo")
    default String opcionalParaNulo(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.strip();
    }

    @AfterMapping
    default void atualizarCamposOpcionais(@MappingTarget Aluno aluno, AlunoUpdateRequest request) {
        String turma = opcionalParaNulo(request.turma());
        if (turma != null) {
            aluno.setTurma(turma);
        }
        String matricula = opcionalParaNulo(request.matricula());
        if (matricula != null) {
            aluno.setMatricula(matricula);
        }
    }
}
