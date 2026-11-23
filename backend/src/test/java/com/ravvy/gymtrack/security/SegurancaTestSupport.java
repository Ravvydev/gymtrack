package com.ravvy.gymtrack.security;

import com.ravvy.gymtrack.aluno.entity.Aluno;
import com.ravvy.gymtrack.aluno.enums.TipoSexoBiologico;
import com.ravvy.gymtrack.aluno.repository.AlunoRepository;
import com.ravvy.gymtrack.endereco.entity.Endereco;
import com.ravvy.gymtrack.endereco.repository.EnderecoRepository;
import com.ravvy.gymtrack.instituicao.entity.Instituicao;
import com.ravvy.gymtrack.instituicao.repository.InstituicaoRepository;
import com.ravvy.gymtrack.professor.entity.Professor;
import com.ravvy.gymtrack.professor.repository.ProfessorRepository;
import com.ravvy.gymtrack.security.autenticacao.UsuarioAutenticado;
import com.ravvy.gymtrack.security.jwt.JwtService;
import com.ravvy.gymtrack.shared.util.Cpf;
import com.ravvy.gymtrack.shared.util.Email;
import com.ravvy.gymtrack.shared.util.Telefone;
import com.ravvy.gymtrack.usuario.entity.Usuario;
import com.ravvy.gymtrack.usuario.enums.PapelUsuario;
import com.ravvy.gymtrack.usuario.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Component
@Transactional
public class SegurancaTestSupport {

    private static final String SENHA_PADRAO = "Senha@1234";

    private final UsuarioRepository usuarioRepository;
    private final EnderecoRepository enderecoRepository;
    private final AlunoRepository alunoRepository;
    private final ProfessorRepository professorRepository;
    private final InstituicaoRepository instituicaoRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public SegurancaTestSupport(UsuarioRepository usuarioRepository,
                                EnderecoRepository enderecoRepository,
                                AlunoRepository alunoRepository,
                                ProfessorRepository professorRepository,
                                InstituicaoRepository instituicaoRepository,
                                JwtService jwtService,
                                PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.enderecoRepository = enderecoRepository;
        this.alunoRepository = alunoRepository;
        this.professorRepository = professorRepository;
        this.instituicaoRepository = instituicaoRepository;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    public void limparBanco() {
        // Ordem importa: quem aponta para outra tabela sai primeiro
        alunoRepository.deleteAll();
        professorRepository.deleteAll();
        instituicaoRepository.deleteAll();
        enderecoRepository.deleteAll();
        usuarioRepository.deleteAll();
    }

    /**
     * Usuário NÃO salvo: quem o referencia (aluno, professor, instituição) o persiste em cascata.
     */
    private Usuario novoUsuario(String email, PapelUsuario papel) {
        return new Usuario(new Email(email), passwordEncoder.encode(SENHA_PADRAO), papel);
    }

    public Usuario criarAdmin() {
        return usuarioRepository.save(novoUsuario("admin@teste.com", PapelUsuario.ADMIN));
    }

    public Endereco criarEndereco() {
        Endereco endereco = new Endereco();
        endereco.setRua("Rua Teste");
        endereco.setBairro("Centro");
        endereco.setComplemento("Casa");
        endereco.setCidade("Palmeira dos Indios");
        endereco.setEstado("Alagoas");
        endereco.setNumeroCasa(100);
        endereco.setCep("57608180");
        endereco.setUf("AL");
        return enderecoRepository.save(endereco);
    }

    public Instituicao criarInstituicao(int n) {
        Instituicao instituicao = new Instituicao();
        instituicao.setNome("Instituicao Teste " + n);
        instituicao.setTelefone(new Telefone("82999990000"));
        instituicao.setEndereco(criarEndereco());
        instituicao.setUsuario(novoUsuario("instituicao" + n + "@teste.com", PapelUsuario.INSTITUICAO));
        return instituicaoRepository.save(instituicao);
    }

    public Professor criarProfessor(int n, Instituicao instituicao) {
        Professor professor = new Professor();
        professor.setNome("Professor Teste " + n);
        professor.setCpf(new Cpf(gerarCpf(2000 + n)));
        professor.setDataNascimento(LocalDate.of(1980, 1, 1));
        professor.setSexo(TipoSexoBiologico.FEMININO);
        professor.setTelefone(new Telefone("82999990000"));
        professor.setEndereco(criarEndereco());
        professor.setInstituicao(instituicao);
        professor.setUsuario(novoUsuario("professor" + n + "@teste.com", PapelUsuario.PROFESSOR));
        return professorRepository.save(professor);
    }

    public Aluno criarAluno(int n, Professor professor, Instituicao instituicao) {
        Aluno aluno = new Aluno();
        aluno.setNome("Aluno Teste " + n);
        aluno.setDataNascimento(LocalDate.of(2012, 5, 10));
        aluno.setSexo(TipoSexoBiologico.MASCULINO);
        aluno.setTelefone(new Telefone("82999990000"));
        aluno.setCpf(new Cpf(gerarCpf(1000 + n)));
        aluno.setEndereco(criarEndereco());
        aluno.setProfessor(professor);
        aluno.setInstituicao(instituicao);
        aluno.setUsuario(novoUsuario("aluno" + n + "@teste.com", PapelUsuario.ALUNO));
        return alunoRepository.save(aluno);
    }

    /**
     * Token no mesmo formato que o login devolve: passa pelo filtro JWT de verdade.
     */
    public String tokenPara(Usuario usuario) {
        return "Bearer " + jwtService.gerarToken(new UsuarioAutenticado(usuario));
    }

    /**
     * Gera um CPF com dígitos verificadores válidos a partir de uma sequência.
     * Usamos sequências diferentes para cada pessoa, porque o CPF não se repete.
     */
    public static String gerarCpf(int sequencia) {
        int[] d = new int[11];
        String base = String.format("%09d", sequencia);
        for (int i = 0; i < 9; i++) {
            d[i] = base.charAt(i) - '0';
        }
        d[9] = digitoVerificador(d, 10);
        d[10] = digitoVerificador(d, 11);
        StringBuilder cpf = new StringBuilder();
        for (int x : d) {
            cpf.append(x);
        }
        return cpf.toString();
    }

    private static int digitoVerificador(int[] d, int pesoInicial) {
        int soma = 0;
        for (int i = 0; i < pesoInicial - 1; i++) {
            soma += d[i] * (pesoInicial - i);
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}