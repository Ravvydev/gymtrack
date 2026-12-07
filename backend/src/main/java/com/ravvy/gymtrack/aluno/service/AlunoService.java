package com.ravvy.gymtrack.aluno.service;

import com.ravvy.gymtrack.aluno.dto.AlunoCreateRequest;
import com.ravvy.gymtrack.aluno.dto.AlunoResponse;
import com.ravvy.gymtrack.aluno.dto.AlunoUpdateDadosSensiveisRequest;
import com.ravvy.gymtrack.aluno.dto.AlunoUpdateRequest;
import com.ravvy.gymtrack.aluno.entity.Aluno;
import com.ravvy.gymtrack.aluno.mapper.AlunoMapper;
import com.ravvy.gymtrack.aluno.repository.AlunoRepository;
import com.ravvy.gymtrack.endereco.dto.EnderecoVinculoValidator;
import com.ravvy.gymtrack.endereco.mapper.EnderecoMapper;
import com.ravvy.gymtrack.endereco.service.EnderecoService;
import com.ravvy.gymtrack.instituicao.entity.Instituicao;
import com.ravvy.gymtrack.instituicao.repository.InstituicaoRepository;
import com.ravvy.gymtrack.instituicao.service.InstituicaoService;
import com.ravvy.gymtrack.professor.entity.Professor;
import com.ravvy.gymtrack.professor.repository.ProfessorRepository;
import com.ravvy.gymtrack.professor.service.ProfessorService;
import com.ravvy.gymtrack.shared.exception.ConflitoNegocioException;
import com.ravvy.gymtrack.shared.exception.EmailDuplicadoException;
import com.ravvy.gymtrack.shared.exception.SenhaAtualIncorretaException;
import com.ravvy.gymtrack.shared.senhas.dto.UpdateSenhaRequest;
import com.ravvy.gymtrack.shared.senhas.validation.SenhaValidator;
import com.ravvy.gymtrack.shared.util.Cpf;
import com.ravvy.gymtrack.shared.util.Email;
import com.ravvy.gymtrack.usuario.entity.Usuario;
import com.ravvy.gymtrack.usuario.enums.PapelUsuario;
import com.ravvy.gymtrack.usuario.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AlunoService {

    // Dependencia
    private final PasswordEncoder passwordEncoder;
    private final AlunoRepository alunoRepository;
    private final EnderecoService enderecoService;
    private final ProfessorService professorService;
    private final InstituicaoService instituicaoService;
    private final AlunoMapper alunoMapper;
    private final UsuarioRepository usuarioRepository;
    private final ProfessorRepository professorRepository;
    private final InstituicaoRepository instituicaoRepository;
    private final EnderecoVinculoValidator enderecoVinculoValidator;
    private final EnderecoMapper enderecoMapper;

    public AlunoService(PasswordEncoder passwordEncoder, AlunoRepository alunoRepository, EnderecoService enderecoService, ProfessorService professorService, InstituicaoService instituicaoService, AlunoMapper alunoMapper, UsuarioRepository usuarioRepository, ProfessorRepository professorRepository, InstituicaoRepository instituicaoRepository, EnderecoVinculoValidator enderecoVinculoValidator, EnderecoMapper enderecoMapper) {
        this.passwordEncoder = passwordEncoder;
        this.alunoRepository = alunoRepository;
        this.enderecoService = enderecoService;
        this.professorService = professorService;
        this.instituicaoService = instituicaoService;
        this.alunoMapper = alunoMapper;
        this.usuarioRepository = usuarioRepository;
        this.professorRepository = professorRepository;
        this.instituicaoRepository = instituicaoRepository;
        this.enderecoVinculoValidator = enderecoVinculoValidator;
        this.enderecoMapper = enderecoMapper;
    }

    @Transactional
    public AlunoResponse save(AlunoCreateRequest request) {

        SenhaValidator.validar(request.senha());
        String senhaHash = passwordEncoder.encode(request.senha());

        Email email = new Email(
                request.email()
        );

        if (usuarioRepository.existsByEmailEndereco(email.getEndereco())) {
            throw new EmailDuplicadoException();
        }

        Usuario usuario = new Usuario(
                email,
                senhaHash,
                PapelUsuario.ALUNO
        );

        Professor professor = request.professorId() != null
                ? professorService.buscarPorId(request.professorId())
                : null;

        Instituicao instituicao = request.instituicaoId() != null
                ? instituicaoService.buscarPorId(request.instituicaoId())
                : null;

        Cpf cpf = new Cpf(request.cpf());

        Aluno aluno = alunoMapper.toEntity(
                request,
                professor,
                instituicao,
                cpf,
                usuario
        );

        Aluno alunoSalvo = alunoRepository.save(aluno);

        return alunoMapper.toResponse(alunoSalvo);
    }

    @Transactional
    public AlunoResponse update(AlunoUpdateRequest request, Long id) {

        Aluno aluno = buscarPorId(id);

        enderecoMapper.updateEntity(request.endereco(), aluno.getEndereco());

        alunoMapper.updateEntity(aluno, request);

        alunoRepository.save(aluno);

        return alunoMapper.toResponse(aluno);
    }

    @Transactional
    public void updateSenha(UpdateSenhaRequest request, Long idAluno) {

        Aluno aluno = buscarPorId(idAluno);

        if (!passwordEncoder.matches(
                request.senhaAtual(),
                aluno.getUsuario().getSenhaHash())) {

            throw new SenhaAtualIncorretaException();
        }

        SenhaValidator.validar(request.senhaNova());

        String hashNovo = passwordEncoder.encode(request.senhaNova());

        aluno.getUsuario().alterarSenha(hashNovo);

        alunoRepository.save(aluno);
    }

    @Transactional
    public void updateDadosSensiveis(AlunoUpdateDadosSensiveisRequest request,
                                     Long id
    ) {

        Aluno aluno = buscarPorId(id);

        aluno.setDataNascimento(request.dataNascimento());
        aluno.setSexo(request.sexo());

        alunoRepository.save(aluno);

    }

    @Transactional
    public AlunoResponse buscarResponsePorId(Long id) {

        Aluno aluno = alunoRepository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException(
                                "Aluno não encontrado no id " + id
                        )
                );

        return alunoMapper.toResponse(aluno);
    }

    public void deleteById(Long id) {

        Aluno aluno = buscarPorId(id);
        alunoRepository.delete(aluno);

    }

    public Aluno buscarPorId(Long id) {
        return alunoRepository.findById(id).orElseThrow(() ->
                new EntityNotFoundException("Aluno não encontrado no id " + id));
    }

    // ===== AlunoService: métodos (precisa injetar ProfessorRepository e InstituicaoRepository) =====

    @Transactional
    public void vincularProfessor(Long idAluno, Long idProfessor) {
        Aluno aluno = buscarPorId(idAluno);
        Professor professor = professorRepository.findById(idProfessor).orElseThrow(
                () -> new EntityNotFoundException("Professor não encontrado no id " + idProfessor));

        if (aluno.getProfessor() != null) {
            throw new ConflitoNegocioException("O aluno já possui professor. Desvincule antes de trocar.");
        }
        aluno.setProfessor(professor);
    }

    @Transactional
    public void desvincularProfessor(Long idAluno) {
        buscarPorId(idAluno).setProfessor(null);
    }

    @Transactional
    public void vincularInstituicao(Long idAluno, Long idInstituicao) {
        Aluno aluno = buscarPorId(idAluno);
        Instituicao instituicao = instituicaoRepository.findById(idInstituicao).orElseThrow(
                () -> new EntityNotFoundException("Instituição não encontrada no id " + idInstituicao));

        if (aluno.getInstituicao() != null) {
            throw new ConflitoNegocioException("O aluno já possui instituição. Desvincule antes de trocar.");
        }
        aluno.setInstituicao(instituicao);
    }

    @Transactional
    public void desvincularInstituicao(Long idAluno) {
        buscarPorId(idAluno).setInstituicao(null);
    }

}
