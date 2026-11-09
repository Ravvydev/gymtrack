/**
 * GymTrack - Motor de Regras e Normas Oficiais PROESP-Br (Versão 2021)
 * Projeto Esporte Brasil - UFRGS / CNPq
 * Autores: Anelise Reis Gaya, Adroaldo Gaya, Augusto Pedretti e Júlio Mello
 */

const GYMTRACK_STORAGE_KEYS = {
  ALUNOS: 'gymtrack_alunos',
  AVALIACOES: 'gymtrack_avaliacoes',
  CONFIG: 'gymtrack_config',
  USUARIO_ATUAL: 'gymtrack_usuario',
  PROFESSORES: 'gymtrack_professores',
  INSTITUICOES: 'gymtrack_instituicoes'
};

// =========================================================================
// TABELAS OFICIAIS DE PONTOS DE CORTE E CRITÉRIOS DE SAÚDE (PROESP-BR 2021)
// =========================================================================

const TABELA_PROESP_IMC_SAUDE = {
  M: { 6: 17.7, 7: 17.8, 8: 19.2, 9: 19.3, 10: 20.7, 11: 22.1, 12: 22.2, 13: 22.0, 14: 22.2, 15: 23.0, 16: 24.0, 17: 25.4 },
  F: { 6: 17.0, 7: 17.1, 8: 18.2, 9: 19.1, 10: 20.9, 11: 22.3, 12: 22.6, 13: 22.0, 14: 22.0, 15: 22.4, 16: 24.0, 17: 24.0 }
};

const TABELA_PROESP_CORRIDA_6MIN_SAUDE = {
  M: { 6: 675, 7: 730, 8: 768, 9: 820, 10: 856, 11: 930, 12: 966, 13: 995, 14: 1060, 15: 1130, 16: 1190, 17: 1190 },
  F: { 6: 630, 7: 683, 8: 715, 9: 745, 10: 790, 11: 840, 12: 900, 13: 940, 14: 985, 15: 1005, 16: 1070, 17: 1110 }
};

const TABELA_PROESP_FLEX_SAUDE = {
  M: { 6: 29.0, 7: 29.0, 8: 32.5, 9: 29.0, 10: 29.5, 11: 29.5, 12: 29.5, 13: 26.5, 14: 30.5, 15: 31.0, 16: 34.5, 17: 34.0 },
  F: { 6: 40.5, 7: 40.5, 8: 39.5, 9: 35.0, 10: 36.5, 11: 34.5, 12: 39.5, 13: 38.5, 14: 38.5, 15: 38.5, 16: 39.5, 17: 39.5 }
};

const TABELA_PROESP_ABDOMINAL_SAUDE = {
  M: { 6: 18, 7: 18, 8: 24, 9: 26, 10: 31, 11: 37, 12: 41, 13: 42, 14: 43, 15: 45, 16: 46, 17: 47 },
  F: { 6: 18, 7: 18, 8: 18, 9: 20, 10: 26, 11: 30, 12: 30, 13: 33, 14: 34, 15: 34, 16: 34, 17: 34 }
};

const TABELA_PROESP_MEDICINE_SAUDE = {
  M: { 6: 147.0, 7: 168.7, 8: 190.0, 9: 210.0, 10: 232.0, 11: 260.0, 12: 290.0, 13: 335.0, 14: 400.0, 15: 440.0, 16: 480.0, 17: 500.0 },
  F: { 6: 125.0, 7: 140.0, 8: 158.1, 9: 175.0, 10: 202.0, 11: 228.0, 12: 260.0, 13: 280.0, 14: 290.0, 15: 306.0, 16: 310.0, 17: 315.0 }
};

const TABELA_PROESP_VELOCIDADE_SAUDE = {
  M: { 6: 4.81, 7: 4.52, 8: 4.31, 9: 4.25, 10: 4.09, 11: 4.00, 12: 3.88, 13: 3.72, 14: 3.54, 15: 3.40, 16: 3.28, 17: 3.22 },
  F: { 6: 5.22, 7: 4.88, 8: 4.66, 9: 4.58, 10: 4.44, 11: 4.36, 12: 4.28, 13: 4.17, 14: 4.16, 15: 4.07, 16: 4.01, 17: 3.91 }
};

// =========================================================================
// TABELAS NORMATIVAS DE DESEMPENHO MOTOR (RF19 - 5 NÍVEIS OFICIAIS PROESP-Br)
// Classificação: Fraco (<P20), Razoável (P20-P40), Bom (P40-P60), Muito Bom (P60-P80), Excelência (>=P80)
// =========================================================================
const TABELA_PROESP_PERCENTIS = {
  corrida6min: {
    M: { 6:[580,675,760,860], 7:[620,730,820,930], 8:[650,768,870,980], 9:[700,820,920,1030], 10:[750,856,960,1070], 11:[810,930,1020,1140], 12:[850,966,1070,1190], 13:[880,995,1110,1240], 14:[930,1060,1180,1310], 15:[990,1130,1260,1400], 16:[1040,1190,1320,1470], 17:[1050,1190,1340,1500] },
    F: { 6:[540,630,710,810], 7:[580,683,770,870], 8:[610,715,810,910], 9:[630,745,840,940], 10:[700,790,890,990], 11:[740,840,940,1050], 12:[790,900,1000,1110], 13:[820,940,1040,1150], 14:[860,985,1090,1200], 15:[880,1005,1110,1230], 16:[930,1070,1170,1290], 17:[960,1110,1210,1330] }
  },
  abdominais1min: {
    M: { 6:[12,18,23,28], 7:[12,18,23,28], 8:[17,24,29,35], 9:[19,26,31,37], 10:[25,31,36,42], 11:[30,37,42,48], 12:[34,41,46,52], 13:[35,42,48,54], 14:[36,43,49,56], 15:[38,45,51,58], 16:[39,46,53,60], 17:[40,47,54,62] },
    F: { 6:[12,18,22,27], 7:[12,18,22,27], 8:[12,18,22,27], 9:[14,20,25,31], 10:[20,26,31,37], 11:[24,30,35,41], 12:[24,30,35,41], 13:[26,33,38,44], 14:[27,34,39,45], 15:[27,34,39,45], 16:[27,34,40,46], 17:[27,34,40,46] }
  },
  sentarAlcancar: {
    M: { 6:[23.0,29.0,33.0,38.0], 7:[23.0,29.0,33.0,38.0], 8:[26.0,32.5,37.0,42.0], 9:[23.0,29.0,33.5,39.0], 10:[24.0,29.5,34.0,39.0], 11:[24.0,29.5,34.0,39.0], 12:[24.0,29.5,34.0,39.0], 13:[21.0,26.5,31.0,36.5], 14:[25.0,30.5,35.0,41.0], 15:[25.5,31.0,36.0,42.0], 16:[28.5,34.5,39.5,45.0], 17:[28.0,34.0,39.0,45.0] },
    F: { 6:[34.0,40.5,45.0,50.0], 7:[34.0,40.5,45.0,50.0], 8:[33.0,39.5,44.0,49.5], 9:[29.0,35.0,40.0,45.5], 10:[30.5,36.5,41.5,47.0], 11:[28.5,34.5,40.0,46.0], 12:[33.5,39.5,44.5,50.5], 13:[32.5,38.5,43.5,49.5], 14:[32.5,38.5,43.5,49.5], 15:[32.5,38.5,44.0,50.0], 16:[33.5,39.5,45.0,51.5], 17:[33.5,39.5,45.0,51.5] }
  },
  saltoHorizontal: {
    M: { 6:[90,104,116,130], 7:[98,112,124,138], 8:[106,120,132,148], 9:[114,128,140,156], 10:[120,134,146,160], 11:[128,142,155,170], 12:[135,150,164,180], 13:[145,162,178,195], 14:[158,176,192,212], 15:[170,190,208,228], 16:[180,200,218,240], 17:[188,208,226,248] },
    F: { 6:[82,94,106,120], 7:[88,100,112,126], 8:[96,108,120,134], 9:[104,116,128,142], 10:[110,122,134,148], 11:[115,128,140,155], 12:[122,135,148,162], 13:[125,140,152,168], 14:[128,142,155,170], 15:[130,144,158,174], 16:[132,146,160,176], 17:[132,146,160,176] }
  },
  arremessoMedBall: {
    M: { 6:[118,147,175,208], 7:[135,168,200,240], 8:[155,190,225,270], 9:[170,210,250,295], 10:[195,232,270,315], 11:[215,260,305,355], 12:[240,290,340,400], 13:[280,335,395,465], 14:[330,400,470,550], 15:[365,440,520,610], 16:[400,480,565,660], 17:[420,500,590,690] },
    F: { 6:[100,125,150,180], 7:[112,140,168,202], 8:[126,158,190,228], 9:[140,175,210,250], 10:[168,202,235,275], 11:[190,228,265,310], 12:[215,260,300,350], 13:[230,280,325,380], 14:[240,290,340,400], 15:[255,306,355,415], 16:[260,310,360,420], 17:[265,315,365,425] }
  },
  corrida20m: {
    M: { 6:[5.30,5.00,4.81,4.52], 7:[5.00,4.72,4.52,4.25], 8:[4.76,4.50,4.31,4.06], 9:[4.68,4.42,4.25,4.00], 10:[4.42,4.20,4.09,3.88], 11:[4.32,4.10,4.00,3.78], 12:[4.18,3.98,3.88,3.65], 13:[4.00,3.82,3.72,3.50], 14:[3.80,3.62,3.54,3.34], 15:[3.65,3.48,3.40,3.22], 16:[3.52,3.36,3.28,3.12], 17:[3.45,3.30,3.22,3.06] },
    F: { 6:[5.75,5.42,5.22,4.90], 7:[5.38,5.08,4.88,4.60], 8:[5.12,4.84,4.66,4.40], 9:[5.02,4.76,4.58,4.30], 10:[4.78,4.56,4.44,4.20], 11:[4.68,4.46,4.36,4.12], 12:[4.58,4.38,4.28,4.05], 13:[4.46,4.26,4.17,3.96], 14:[4.45,4.25,4.16,3.95], 15:[4.35,4.16,4.07,3.86], 16:[4.28,4.10,4.01,3.80], 17:[4.18,4.00,3.91,3.72] }
  },
  testeQuadrado: {
    M: { 6:[7.70,7.25,6.95,6.50], 7:[7.40,7.00,6.70,6.25], 8:[7.15,6.75,6.48,6.08], 9:[6.95,6.58,6.30,5.92], 10:[6.80,6.45,6.18,5.85], 11:[6.60,6.25,6.00,5.68], 12:[6.40,6.05,5.82,5.50], 13:[6.20,5.88,5.65,5.35], 14:[6.00,5.68,5.46,5.18], 15:[5.85,5.52,5.32,5.05], 16:[5.70,5.38,5.20,4.92], 17:[5.60,5.28,5.10,4.85] },
    F: { 6:[8.00,7.55,7.20,6.75], 7:[7.70,7.28,6.92,6.50], 8:[7.45,7.02,6.70,6.30], 9:[7.25,6.85,6.52,6.18], 10:[7.10,6.72,6.42,6.10], 11:[6.90,6.52,6.24,5.92], 12:[6.70,6.35,6.08,5.78], 13:[6.55,6.20,5.95,5.65], 14:[6.45,6.12,5.88,5.58], 15:[6.38,6.05,5.82,5.52], 16:[6.30,5.98,5.75,5.46], 17:[6.25,5.92,5.70,5.40] }
  }
};

// Dados de Alunos - Exclusivo para Testes e Demonstração (IFAL Campus Palmeira dos Índios)
const DADOS_INICIAIS_ALUNOS = [
  {
    id: 'aluno-ifal-1',
    nome: 'Gabriel Torres de Lima',
    cpf: '789.012.345-67',
    matricula: '2026-IFAL-001',
    dataNascimento: '2010-03-20',
    idade: 16,
    sexo: 'M',
    instituicaoId: 'inst-ifal-palmeira',
    escola: 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios',
    professorId: 'prof-marcos-andre',
    professorNome: 'Prof. Marcos André',
    turma: '1º Ano Info',
    turno: 'Manhã',
    email: 'gabriel.torres@ifal.edu.br',
    telefone: '(82) 99123-4567',
    observacoes: 'Apto para atividades físicas intensas. Pratica futsal e corrida.',
    status: 'Ativo',
    dataCadastro: '2026-02-15'
  },
  {
    id: 'aluno-ifal-2',
    nome: 'Mariana Duarte Barros',
    cpf: '890.123.456-78',
    matricula: '2026-IFAL-002',
    dataNascimento: '2011-09-14',
    idade: 15,
    sexo: 'F',
    instituicaoId: 'inst-ifal-palmeira',
    escola: 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios',
    professorId: 'prof-marcos-andre',
    professorNome: 'Prof. Marcos André',
    turma: '2º Ano Info',
    turno: 'Manhã',
    email: 'mariana.barros@ifal.edu.br',
    telefone: '(82) 99234-5678',
    observacoes: 'Excelente flexibilidade e resistência cardiorrespiratória.',
    status: 'Ativo',
    dataCadastro: '2026-02-18'
  },
  {
    id: 'aluno-ifal-3',
    nome: 'Lucas Vinicius Cavalcante',
    cpf: '901.234.567-89',
    matricula: '2026-IFAL-003',
    dataNascimento: '2010-11-05',
    idade: 16,
    sexo: 'M',
    instituicaoId: 'inst-ifal-palmeira',
    escola: 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios',
    professorId: 'prof-marcos-andre',
    professorNome: 'Prof. Marcos André',
    turma: '1º Ano Eletro',
    turno: 'Tarde',
    email: 'lucas.vinicius@ifal.edu.br',
    telefone: '(82) 99345-6789',
    observacoes: 'Estudante novo no campus. Sem avaliações físicas registradas (ideal para testar novo cadastro).',
    status: 'Ativo',
    dataCadastro: '2026-03-01'
  }
];

// Dados Iniciais de Instituições de Ensino (RF03)
const DADOS_INICIAIS_INSTITUICOES = [
  {
    id: 'inst-ifal-palmeira',
    nome: 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios',
    rede: 'Rede Federal',
    cidade: 'Palmeira dos Índios',
    estado: 'AL',
    responsavel: 'Prof. Marcos André',
    telefone: '(82) 3421-2345',
    email: 'palmeira@ifal.edu.br',
    totalAlunos: 580,
    turmas: ['1º Ano Info', '2º Ano Info', '3º Ano Info', '1º Ano Eletro']
  }
];

// Dados Iniciais de Professores / Avaliadores (RF02)
const DADOS_INICIAIS_PROFESSORES = [
  {
    id: 'prof-marcos-andre',
    nome: 'Prof. Marcos André',
    cpf: '567.890.123-45',
    email: 'marcos.andre@ifal.edu.br',
    cref: '004512-G/AL',
    instituicaoId: 'inst-ifal-palmeira',
    instituicaoNome: 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios',
    telefone: '(82) 99876-5432',
    status: 'Ativo',
    dataCadastro: '2026-02-01'
  }
];

// Dados Iniciais de Avaliações (Longitudinais para comparação imediata no IFAL)
const DADOS_INICIAIS_AVALIACOES = [
  // GABRIEL TORRES (IFAL Palmeira dos Índios) - Avaliação 1 (Diagnóstica)
  {
    id: 'aval-ifal-1',
    alunoId: 'aluno-ifal-1',
    alunoNome: 'Gabriel Torres de Lima',
    alunoIdade: 16,
    alunoSexo: 'M',
    avaliadorId: 'prof-marcos-andre',
    avaliadorNome: 'Prof. Marcos André',
    cidade: 'Palmeira dos Índios',
    estado: 'AL',
    instituicaoId: 'inst-ifal-palmeira',
    dataAvaliacao: '2026-03-02',
    etiquetaCiclo: '1º Ciclo (Diagnóstica / Início do Ano)',
    medidas: {
      massaCorporal: 62.0,
      estatura: 172.0,
      envergadura: 174.0,
      perimetroCintura: 72.0,
      imc: 20.96,
      relacaoCinturaEstatura: 0.42
    },
    testes: {
      corrida6min: { t1: 1180, t2: 1220, melhor: 1220, tentativaVencedora: 2, unidade: 'm', tipo: 'maior' },
      abdominais1min: { t1: 42, t2: 45, melhor: 45, tentativaVencedora: 2, unidade: 'reps', tipo: 'maior' },
      corrida20m: { t1: 3.42, t2: 3.35, melhor: 3.35, tentativaVencedora: 2, unidade: 's', tipo: 'menor' },
      sentarAlcancar: { t1: 32.0, t2: 35.5, melhor: 35.5, tentativaVencedora: 2, unidade: 'cm', tipo: 'maior' },
      arremessoMedBall: { t1: 440.0, t2: 475.0, melhor: 475.0, tentativaVencedora: 2, unidade: 'cm', tipo: 'maior' },
      saltoHorizontal: { t1: 195.0, t2: 205.0, melhor: 205.0, tentativaVencedora: 2, unidade: 'cm', tipo: 'maior' },
      testeQuadrado: { t1: 5.40, t2: 5.25, melhor: 5.25, tentativaVencedora: 2, unidade: 's', tipo: 'menor' }
    },
    observacoes: 'Excelente aptidão física no IFAL Campus Palmeira dos Índios. Destaque em corrida e agilidade.'
  },
  // GABRIEL TORRES (IFAL Palmeira dos Índios) - Avaliação 2 (Semestral com Evolução)
  {
    id: 'aval-ifal-2',
    alunoId: 'aluno-ifal-1',
    alunoNome: 'Gabriel Torres de Lima',
    alunoIdade: 16,
    alunoSexo: 'M',
    avaliadorId: 'prof-marcos-andre',
    avaliadorNome: 'Prof. Marcos André',
    cidade: 'Palmeira dos Índios',
    estado: 'AL',
    instituicaoId: 'inst-ifal-palmeira',
    dataAvaliacao: '2026-08-10',
    etiquetaCiclo: '2º Ciclo (Semestral / Meio do Ano)',
    medidas: {
      massaCorporal: 63.5,
      estatura: 173.5,
      envergadura: 175.5,
      perimetroCintura: 71.5,
      imc: 21.10,
      relacaoCinturaEstatura: 0.41
    },
    testes: {
      corrida6min: { t1: 1240, t2: 1290, melhor: 1290, tentativaVencedora: 2, unidade: 'm', tipo: 'maior' },
      abdominais1min: { t1: 46, t2: 49, melhor: 49, tentativaVencedora: 2, unidade: 'reps', tipo: 'maior' },
      corrida20m: { t1: 3.32, t2: 3.25, melhor: 3.25, tentativaVencedora: 2, unidade: 's', tipo: 'menor' },
      sentarAlcancar: { t1: 36.0, t2: 38.0, melhor: 38.0, tentativaVencedora: 2, unidade: 'cm', tipo: 'maior' },
      arremessoMedBall: { t1: 480.0, t2: 510.0, melhor: 510.0, tentativaVencedora: 2, unidade: 'cm', tipo: 'maior' },
      saltoHorizontal: { t1: 208.0, t2: 218.0, melhor: 218.0, tentativaVencedora: 2, unidade: 'cm', tipo: 'maior' },
      testeQuadrado: { t1: 5.20, t2: 5.08, melhor: 5.08, tentativaVencedora: 2, unidade: 's', tipo: 'menor' }
    },
    observacoes: 'Evolução consistente em todas as 7 capacidades motoras após treinos orientados pelo Prof. Marcos André.'
  },
  // MARIANA DUARTE (IFAL Palmeira dos Índios) - Avaliação 1
  {
    id: 'aval-ifal-3',
    alunoId: 'aluno-ifal-2',
    alunoNome: 'Mariana Duarte Barros',
    alunoIdade: 15,
    alunoSexo: 'F',
    avaliadorId: 'prof-marcos-andre',
    avaliadorNome: 'Prof. Marcos André',
    cidade: 'Palmeira dos Índios',
    estado: 'AL',
    instituicaoId: 'inst-ifal-palmeira',
    dataAvaliacao: '2026-03-05',
    etiquetaCiclo: '1º Ciclo (Diagnóstica / Início do Ano)',
    medidas: {
      massaCorporal: 49.0,
      estatura: 161.0,
      envergadura: 162.0,
      perimetroCintura: 64.0,
      imc: 18.9,
      relacaoCinturaEstatura: 0.40
    },
    testes: {
      corrida6min: { t1: 1040, t2: 1080, melhor: 1080, tentativaVencedora: 2, unidade: 'm', tipo: 'maior' },
      abdominais1min: { t1: 32, t2: 36, melhor: 36, tentativaVencedora: 2, unidade: 'reps', tipo: 'maior' },
      corrida20m: { t1: 4.15, t2: 4.05, melhor: 4.05, tentativaVencedora: 2, unidade: 's', tipo: 'menor' },
      sentarAlcancar: { t1: 40.0, t2: 43.0, melhor: 43.0, tentativaVencedora: 2, unidade: 'cm', tipo: 'maior' },
      arremessoMedBall: { t1: 320.0, t2: 345.0, melhor: 345.0, tentativaVencedora: 2, unidade: 'cm', tipo: 'maior' },
      saltoHorizontal: { t1: 152.0, t2: 160.0, melhor: 160.0, tentativaVencedora: 2, unidade: 'cm', tipo: 'maior' },
      testeQuadrado: { t1: 6.10, t2: 5.92, melhor: 5.92, tentativaVencedora: 2, unidade: 's', tipo: 'menor' }
    },
    observacoes: 'Excelente flexibilidade e resistência cardiorrespiratória em plena Zona Saudável.'
  }
];

const GymTrack = {
  init() {
    // Versão de sincronização para garantir apenas os dados oficiais de teste do IFAL Palmeira dos Índios
    const VERSAO_LIMPEZA = 'gymtrack_v_clean_ifal_2026_v1';
    if (localStorage.getItem(VERSAO_LIMPEZA) !== 'true') {
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.ALUNOS, JSON.stringify(DADOS_INICIAIS_ALUNOS));
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.AVALIACOES, JSON.stringify(DADOS_INICIAIS_AVALIACOES));
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.INSTITUICOES, JSON.stringify(DADOS_INICIAIS_INSTITUICOES));
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.PROFESSORES, JSON.stringify(DADOS_INICIAIS_PROFESSORES));
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.USUARIO_ATUAL, JSON.stringify({
        nome: 'Prof. Marcos André',
        papel: 'Professor de Educação Física (IFAL Palmeira dos Índios)',
        escola: 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios',
        cidade: 'Palmeira dos Índios',
        estado: 'AL',
        tipo: 'professor'
      }));
      localStorage.setItem(VERSAO_LIMPEZA, 'true');
    }

    if (!localStorage.getItem(GYMTRACK_STORAGE_KEYS.ALUNOS)) {
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.ALUNOS, JSON.stringify(DADOS_INICIAIS_ALUNOS));
    }
    if (!localStorage.getItem(GYMTRACK_STORAGE_KEYS.AVALIACOES)) {
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.AVALIACOES, JSON.stringify(DADOS_INICIAIS_AVALIACOES));
    }
    if (!localStorage.getItem(GYMTRACK_STORAGE_KEYS.INSTITUICOES)) {
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.INSTITUICOES, JSON.stringify(DADOS_INICIAIS_INSTITUICOES));
    }
    if (!localStorage.getItem(GYMTRACK_STORAGE_KEYS.PROFESSORES)) {
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.PROFESSORES, JSON.stringify(DADOS_INICIAIS_PROFESSORES));
    }
    if (!localStorage.getItem(GYMTRACK_STORAGE_KEYS.USUARIO_ATUAL)) {
      localStorage.setItem(GYMTRACK_STORAGE_KEYS.USUARIO_ATUAL, JSON.stringify({
        nome: 'Prof. Marcos André',
        papel: 'Professor de Educação Física (IFAL Palmeira dos Índios)',
        escola: 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios',
        cidade: 'Palmeira dos Índios',
        estado: 'AL',
        tipo: 'professor'
      }));
    }
  },

  validarCPF(cpf) {
    if (!cpf) return false;
    const limpo = cpf.replace(/\D/g, '');
    if (limpo.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(limpo)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(limpo.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(limpo.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(limpo.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(limpo.substring(10, 11))) return false;
    return true;
  },

  getAlunos() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(GYMTRACK_STORAGE_KEYS.ALUNOS)) || [];
    } catch (e) {
      return [];
    }
  },

  getAlunoById(id) {
    return this.getAlunos().find(a => a.id === id) || null;
  },

  saveAluno(alunoData) {
    const alunos = this.getAlunos();

    // Validação de Duplicidade de CPF (RF01)
    if (alunoData.cpf) {
      const cpfLimpo = alunoData.cpf.replace(/\D/g, '');
      const cpfDuplicado = alunos.find(a => a.id !== alunoData.id && a.cpf && a.cpf.replace(/\D/g, '') === cpfLimpo);
      if (cpfDuplicado) {
        return { success: false, erro: `O CPF ${alunoData.cpf} já está cadastrado para o aluno ${cpfDuplicado.nome}.` };
      }
    }

    if (alunoData.id) {
      const index = alunos.findIndex(a => a.id === alunoData.id);
      if (index !== -1) alunos[index] = { ...alunos[index], ...alunoData };
      else alunos.push(alunoData);
    } else {
      const novoId = 'aluno-' + Date.now();
      const novoAluno = {
        id: novoId,
        status: 'Ativo',
        dataCadastro: new Date().toISOString().split('T')[0],
        ...alunoData
      };
      alunos.unshift(novoAluno);
    }
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.ALUNOS, JSON.stringify(alunos));
    return { success: true };
  },

  deleteAluno(id) {
    let alunos = this.getAlunos().filter(a => a.id !== id);
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.ALUNOS, JSON.stringify(alunos));
    let avaliacoes = this.getAvaliacoes().filter(av => av.alunoId !== id);
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.AVALIACOES, JSON.stringify(avaliacoes));
    return true;
  },

  getAvaliacoes() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(GYMTRACK_STORAGE_KEYS.AVALIACOES)) || [];
    } catch (e) {
      return [];
    }
  },

  getAvaliacoesPorAluno(alunoId) {
    const avaliacoes = this.getAvaliacoes();
    // Ordenar cronologicamente (da mais antiga para a mais recente)
    return avaliacoes
      .filter(av => av.alunoId === alunoId)
      .sort((a, b) => new Date(a.dataAvaliacao) - new Date(b.dataAvaliacao));
  },

  getAvaliacaoById(id) {
    return this.getAvaliacoes().find(av => av.id === id) || null;
  },

  saveAvaliacao(avaliacaoData) {
    const avaliacoes = this.getAvaliacoes();
    if (avaliacaoData.id) {
      const index = avaliacoes.findIndex(av => av.id === avaliacaoData.id);
      if (index !== -1) avaliacoes[index] = { ...avaliacoes[index], ...avaliacaoData };
      else avaliacoes.push(avaliacaoData);
    } else {
      const novoId = 'aval-' + Date.now();
      const novaAvaliacao = {
        id: novoId,
        dataCriacao: new Date().toISOString(),
        ...avaliacaoData
      };
      avaliacoes.unshift(novaAvaliacao);
    }
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.AVALIACOES, JSON.stringify(avaliacoes));
    return true;
  },

  deleteAvaliacao(id) {
    const avaliacoes = this.getAvaliacoes().filter(av => av.id !== id);
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.AVALIACOES, JSON.stringify(avaliacoes));
    return true;
  },

  // Regra de Maior/Melhor Desempenho
  calcularMelhorTentativa(t1, t2, tipo) {
    const v1 = parseFloat(t1);
    const v2 = parseFloat(t2);

    const hasV1 = !isNaN(v1) && v1 > 0;
    const hasV2 = !isNaN(v2) && v2 > 0;

    if (!hasV1 && !hasV2) return { melhor: null, tentativa: null };
    if (hasV1 && !hasV2) return { melhor: v1, tentativa: 1 };
    if (!hasV1 && hasV2) return { melhor: v2, tentativa: 2 };

    if (tipo === 'menor') {
      if (v1 <= v2) return { melhor: v1, tentativa: 1 };
      return { melhor: v2, tentativa: 2 };
    } else {
      if (v1 >= v2) return { melhor: v1, tentativa: 1 };
      return { melhor: v2, tentativa: 2 };
    }
  },

  calcularIMC(massaKg, estaturaCm) {
    if (!massaKg || !estaturaCm || estaturaCm <= 0) return null;
    const alturaM = estaturaCm / 100;
    const imc = massaKg / (alturaM * alturaM);
    return parseFloat(imc.toFixed(1));
  },

  calcularRelacaoCinturaEstatura(cinturaCm, estaturaCm) {
    if (!cinturaCm || !estaturaCm || estaturaCm <= 0) return null;
    return parseFloat((cinturaCm / estaturaCm).toFixed(2));
  },

  classificarSaudePROESP(tipo, valor, idade, sexo) {
    if (!valor || !idade) return { status: 'Não avaliado', zona: 'neutro' };
    
    const idadeNorm = Math.min(Math.max(parseInt(idade) || 12, 6), 17);
    const sexoNorm = sexo === 'F' ? 'F' : 'M';

    if (tipo === 'imc') {
      const corte = TABELA_PROESP_IMC_SAUDE[sexoNorm][idadeNorm];
      if (!corte) return { status: 'Adequado', zona: 'saudavel' };
      const emRisco = valor > corte;
      return {
        status: emRisco ? 'Zona de Risco à Saúde' : 'Zona Saudável',
        zona: emRisco ? 'risco' : 'saudavel',
        pontoCorte: corte,
        explicacao: `Corte crítico (${idadeNorm} anos, ${sexoNorm}): ${corte} kg/m²`
      };
    }

    if (tipo === 'rce') {
      const emRisco = valor > 0.50;
      return {
        status: emRisco ? 'Zona de Risco à Saúde' : 'Zona Saudável',
        zona: emRisco ? 'risco' : 'saudavel',
        pontoCorte: 0.50,
        explicacao: 'Ponto de corte universal: 0,50'
      };
    }

    if (tipo === 'corrida6min') {
      const corte = TABELA_PROESP_CORRIDA_6MIN_SAUDE[sexoNorm][idadeNorm];
      const emRisco = valor < corte;
      return {
        status: emRisco ? 'Zona de Risco à Saúde' : 'Zona Saudável',
        zona: emRisco ? 'risco' : 'saudavel',
        pontoCorte: corte,
        explicacao: `Corte crítico: ${corte} m`
      };
    }

    if (tipo === 'sentarAlcancar') {
      const corte = TABELA_PROESP_FLEX_SAUDE[sexoNorm][idadeNorm];
      const emRisco = valor < corte;
      return {
        status: emRisco ? 'Zona de Risco à Saúde' : 'Zona Saudável',
        zona: emRisco ? 'risco' : 'saudavel',
        pontoCorte: corte,
        explicacao: `Corte crítico: ${corte} cm`
      };
    }

    if (tipo === 'abdominais1min') {
      const corte = TABELA_PROESP_ABDOMINAL_SAUDE[sexoNorm][idadeNorm];
      const emRisco = valor < corte;
      return {
        status: emRisco ? 'Zona de Risco à Saúde' : 'Zona Saudável',
        zona: emRisco ? 'risco' : 'saudavel',
        pontoCorte: corte,
        explicacao: `Corte crítico: ${corte} reps`
      };
    }

    if (tipo === 'arremessoMedBall') {
      const corte = TABELA_PROESP_MEDICINE_SAUDE[sexoNorm][idadeNorm];
      const emRisco = valor < corte;
      return {
        status: emRisco ? 'Zona de Risco à Saúde' : 'Zona Saudável',
        zona: emRisco ? 'risco' : 'saudavel',
        pontoCorte: corte,
        explicacao: `Corte crítico: ${corte} cm`
      };
    }

    if (tipo === 'corrida20m') {
      const corte = TABELA_PROESP_VELOCIDADE_SAUDE[sexoNorm][idadeNorm];
      const emRisco = valor > corte;
      return {
        status: emRisco ? 'Zona de Risco à Saúde' : 'Zona Saudável',
        zona: emRisco ? 'risco' : 'saudavel',
        pontoCorte: corte,
        explicacao: `Corte crítico: ${corte} s`
      };
    }

    return { status: 'Normal', zona: 'saudavel' };
  },

  // =========================================================================
  // CLASSIFICAÇÃO DE DESEMPENHO FÍSICO MOTOR (RF19 - 5 Níveis Oficiais)
  // Fraco, Razoável, Bom, Muito Bom e Excelência
  // =========================================================================
  classificarDesempenhoPROESP(tipo, valor, idade, sexo) {
    if (valor === undefined || valor === null || valor === '' || !idade || !TABELA_PROESP_PERCENTIS[tipo]) {
      return { nivel: 'Não classificado', percentil: '-', badgeClasse: 'badge-desempenho-bom', icone: 'fa-minus', cor: '#94a3b8' };
    }

    const idadeNorm = Math.min(Math.max(parseInt(idade) || 12, 6), 17);
    const sexoNorm = sexo === 'F' ? 'F' : 'M';
    const tabela = TABELA_PROESP_PERCENTIS[tipo][sexoNorm];
    if (!tabela || !tabela[idadeNorm]) {
      return { nivel: 'Bom', percentil: 'Média P40-P60', badgeClasse: 'badge-desempenho-bom', icone: 'fa-check', cor: '#16a34a' };
    }

    const p = tabela[idadeNorm]; // [P20, P40, P60, P80]
    const v = parseFloat(valor);
    if (isNaN(v)) return { nivel: 'Não classificado', percentil: '-', badgeClasse: 'badge-desempenho-bom', icone: 'fa-minus', cor: '#94a3b8' };

    // Para testes de velocidade/agilidade onde MENOR tempo é MELHOR
    const menorMelhor = tipo === 'corrida20m' || tipo === 'testeQuadrado';

    if (menorMelhor) {
      if (v <= p[3]) return { nivel: 'Excelência', percentil: 'Superior a P80', badgeClasse: 'badge-desempenho-excelencia', icone: 'fa-trophy', cor: '#b45309' };
      if (v <= p[2]) return { nivel: 'Muito Bom', percentil: 'P60 - P80', badgeClasse: 'badge-desempenho-muitobom', icone: 'fa-medal', cor: '#7e22ce' };
      if (v <= p[1]) return { nivel: 'Bom', percentil: 'P40 - P60', badgeClasse: 'badge-desempenho-bom', icone: 'fa-check', cor: '#15803d' };
      if (v <= p[0]) return { nivel: 'Razoável', percentil: 'P20 - P40', badgeClasse: 'badge-desempenho-razoavel', icone: 'fa-chart-line', cor: '#1d4ed8' };
      return { nivel: 'Fraco', percentil: 'Inferior a P20', badgeClasse: 'badge-desempenho-fraco', icone: 'fa-arrow-down-long', cor: '#475569' };
    } else {
      if (v < p[0]) return { nivel: 'Fraco', percentil: 'Inferior a P20', badgeClasse: 'badge-desempenho-fraco', icone: 'fa-arrow-down-long', cor: '#475569' };
      if (v < p[1]) return { nivel: 'Razoável', percentil: 'P20 - P40', badgeClasse: 'badge-desempenho-razoavel', icone: 'fa-chart-line', cor: '#1d4ed8' };
      if (v < p[2]) return { nivel: 'Bom', percentil: 'P40 - P60', badgeClasse: 'badge-desempenho-bom', icone: 'fa-check', cor: '#15803d' };
      if (v < p[3]) return { nivel: 'Muito Bom', percentil: 'P60 - P80', badgeClasse: 'badge-desempenho-muitobom', icone: 'fa-medal', cor: '#7e22ce' };
      return { nivel: 'Excelência', percentil: 'Superior a P80', badgeClasse: 'badge-desempenho-excelencia', icone: 'fa-trophy', cor: '#b45309' };
    }
  },

  // =========================================================================
  // SISTEMA DE COMPARAÇÃO E EVOLUÇÃO TEMPORAL DO ALUNO
  // =========================================================================
  compararAvaliacoes(avalAntigaId, avalNovaId) {
    const av1 = this.getAvaliacaoById(avalAntigaId);
    const av2 = this.getAvaliacaoById(avalNovaId);

    if (!av1 || !av2) return null;

    // Função de variação matemática
    const calcularDelta = (v1, v2, tipo = 'maior') => {
      if (v1 === null || v1 === undefined || v2 === null || v2 === undefined) {
        return { delta: 0, percentual: 0, melhorou: null, texto: '-' };
      }
      const val1 = parseFloat(v1);
      const val2 = parseFloat(v2);
      if (isNaN(val1) || isNaN(val2)) return { delta: 0, percentual: 0, melhorou: null, texto: '-' };

      const diff = val2 - val1;
      const pct = val1 !== 0 ? ((diff / val1) * 100) : 0;

      let melhorou = false;
      if (tipo === 'menor') {
        // Para testes de tempo (corrida 20m e quadrado 4x4), tempo menor é melhoria!
        melhorou = diff < 0;
      } else {
        melhorou = diff > 0;
      }

      const sinal = diff > 0 ? '+' : '';
      return {
        val1,
        val2,
        diff: parseFloat(diff.toFixed(2)),
        pct: parseFloat(pct.toFixed(1)),
        melhorou,
        estavel: Math.abs(diff) < 0.05,
        sinalDiff: `${sinal}${diff.toFixed(1)}`,
        sinalPct: `${sinal}${pct.toFixed(1)}%`
      };
    };

    // Medidas corporais
    const m1 = av1.medidas || {};
    const m2 = av2.medidas || {};

    const medidasComparadas = {
      massa: calcularDelta(m1.massaCorporal, m2.massaCorporal, 'neutro'),
      estatura: calcularDelta(m1.estatura, m2.estatura, 'maior'),
      envergadura: calcularDelta(m1.envergadura, m2.envergadura, 'maior'),
      cintura: calcularDelta(m1.perimetroCintura, m2.perimetroCintura, 'menor'),
      imc: calcularDelta(m1.imc, m2.imc, 'neutro'),
      rce: calcularDelta(m1.relacaoCinturaEstatura, m2.relacaoCinturaEstatura, 'menor')
    };

    // Testes físicos
    const t1 = av1.testes || {};
    const t2 = av2.testes || {};

    const mapaTestes = [
      { id: 'corrida6min', nome: 'Corrida / Caminhada 6 min', unidade: 'm', tipo: 'maior' },
      { id: 'abdominais1min', nome: 'Abdominais em 1 min', unidade: 'reps', tipo: 'maior' },
      { id: 'corrida20m', nome: 'Corrida de 20 Metros', unidade: 's', tipo: 'menor' },
      { id: 'sentarAlcancar', nome: 'Sentar e Alcançar', unidade: 'cm', tipo: 'maior' },
      { id: 'arremessoMedBall', nome: 'Medicine Ball 2kg', unidade: 'cm', tipo: 'maior' },
      { id: 'saltoHorizontal', nome: 'Salto Horizontal', unidade: 'cm', tipo: 'maior' },
      { id: 'testeQuadrado', nome: 'Teste do Quadrado 4x4', unidade: 's', tipo: 'menor' }
    ];

    const testesComparados = [];
    let testesMelhoradosCount = 0;
    let testesTotalCount = 0;

    mapaTestes.forEach(item => {
      const v1 = t1[item.id] ? t1[item.id].melhor : null;
      const v2 = t2[item.id] ? t2[item.id].melhor : null;
      const res = calcularDelta(v1, v2, item.tipo);

      if (v1 !== null && v2 !== null) {
        testesTotalCount++;
        if (res.melhorou) testesMelhoradosCount++;
      }

      testesComparados.push({
        id: item.id,
        nome: item.nome,
        unidade: item.unidade,
        tipo: item.tipo,
        ...res
      });
    });

    return {
      av1,
      av2,
      medidasComparadas,
      testesComparados,
      testesMelhoradosCount,
      testesTotalCount,
      indiceEvolucaoGeral: testesTotalCount > 0 ? Math.round((testesMelhoradosCount / testesTotalCount) * 100) : 0
    };
  },

  getEstatisticas() {
    const alunos = this.getAlunos();
    const avaliacoes = this.getAvaliacoes();

    const totalAlunos = alunos.length;
    const avaliacoesRealizadas = avaliacoes.length;
    const alunosAvaliadosIds = new Set(avaliacoes.map(a => a.alunoId));
    const pendentes = alunos.filter(a => !alunosAvaliadosIds.has(a.id)).length;

    let somaIMC = 0;
    let countIMC = 0;
    let saudaveisCount = 0;
    let riscoCount = 0;

    avaliacoes.forEach(a => {
      if (a.medidas && a.medidas.imc) {
        somaIMC += a.medidas.imc;
        countIMC++;

        const classif = this.classificarSaudePROESP('imc', a.medidas.imc, a.alunoIdade || 14, a.alunoSexo || 'M');
        if (classif.zona === 'saudavel') saudaveisCount++;
        else riscoCount++;
      }
    });

    const mediaIMC = countIMC > 0 ? (somaIMC / countIMC).toFixed(1) : '20.6';

    return {
      totalAlunos,
      avaliacoesRealizadas,
      avaliacoesPendentes: pendentes,
      mediaIMC,
      saudaveisCount,
      riscoCount,
      alunosRecentes: alunos.slice(0, 5),
      ultimasAvaliacoes: avaliacoes.slice(0, 5)
    };
  },

  getUsuario() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(GYMTRACK_STORAGE_KEYS.USUARIO_ATUAL)) || {
        nome: 'Prof. Marcos André',
        papel: 'Professor de Educação Física (IFAL Palmeira dos Índios)',
        escola: 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios',
        cidade: 'Palmeira dos Índios',
        estado: 'AL',
        tipo: 'professor'
      };
    } catch (e) {
      return {
        nome: 'Prof. Marcos André',
        papel: 'Professor de Educação Física (IFAL Palmeira dos Índios)',
        escola: 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios',
        cidade: 'Palmeira dos Índios',
        estado: 'AL',
        tipo: 'professor'
      };
    }
  },

  setUsuario(usuarioData) {
    this.init();
    const atual = this.getUsuario();
    const atualizado = { ...atual, ...usuarioData };
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.USUARIO_ATUAL, JSON.stringify(atualizado));
    return atualizado;
  },

  // =========================================================================
  // CRUD DE INSTITUIÇÕES DE ENSINO (RF03)
  // =========================================================================
  getInstituicoes() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(GYMTRACK_STORAGE_KEYS.INSTITUICOES)) || [];
    } catch (e) {
      return [];
    }
  },

  getInstituicaoById(id) {
    return this.getInstituicoes().find(i => i.id === id) || null;
  },

  saveInstituicao(instData) {
    const insts = this.getInstituicoes();
    if (instData.id) {
      const idx = insts.findIndex(i => i.id === instData.id);
      if (idx !== -1) insts[idx] = { ...insts[idx], ...instData };
      else insts.push(instData);
    } else {
      const novoId = 'inst-' + Date.now();
      const novoItem = {
        dataCadastro: new Date().toISOString().split('T')[0],
        ...instData,
        id: novoId
      };
      insts.push(novoItem);
    }
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.INSTITUICOES, JSON.stringify(insts));
    return { success: true };
  },

  deleteInstituicao(id) {
    const insts = this.getInstituicoes().filter(i => i.id !== id);
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.INSTITUICOES, JSON.stringify(insts));
    return true;
  },

  // =========================================================================
  // CRUD DE PROFESSORES / AVALIADORES (RF02)
  // =========================================================================
  getProfessores() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(GYMTRACK_STORAGE_KEYS.PROFESSORES)) || [];
    } catch (e) {
      return [];
    }
  },

  getProfessorById(id) {
    return this.getProfessores().find(p => p.id === id) || null;
  },

  saveProfessor(profData) {
    const profs = this.getProfessores();
    if (profData.cpf) {
      const cpfLimpo = profData.cpf.replace(/\D/g, '');
      const duplicado = profs.find(p => p.id !== profData.id && p.cpf && p.cpf.replace(/\D/g, '') === cpfLimpo);
      if (duplicado) {
        return { success: false, erro: `Já existe um professor cadastrado com este CPF (${profData.cpf}).` };
      }
    }
    if (profData.id) {
      const idx = profs.findIndex(p => p.id === profData.id);
      if (idx !== -1) profs[idx] = { ...profs[idx], ...profData };
      else profs.push(profData);
    } else {
      const novoId = 'prof-' + Date.now();
      const novoItem = {
        dataCadastro: new Date().toISOString().split('T')[0],
        status: 'Ativo',
        ...profData,
        id: novoId
      };
      profs.push(novoItem);
    }
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.PROFESSORES, JSON.stringify(profs));
    return { success: true };
  },

  deleteProfessor(id) {
    const profs = this.getProfessores().filter(p => p.id !== id);
    localStorage.setItem(GYMTRACK_STORAGE_KEYS.PROFESSORES, JSON.stringify(profs));
    return true;
  },

  // =========================================================================
  // EXPORTAÇÃO DE RELATÓRIOS (RF25 - XLSX / ODS / CSV Universal)
  // =========================================================================
  exportarTabelaCSV(nomeArquivo, cabecalhos, linhas) {
    let csvContent = '\uFEFF'; // UTF-8 BOM para acentuação perfeita no Excel
    csvContent += cabecalhos.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';') + '\r\n';
    linhas.forEach(linha => {
      csvContent += linha.map(v => `"${(v !== undefined && v !== null ? String(v) : '').replace(/"/g, '""')}"`).join(';') + '\r\n';
    });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nomeArquivo.endsWith('.csv') ? nomeArquivo : nomeArquivo + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  exportarAvaliacoesCSV() {
    const avals = this.getAvaliacoes();
    const cabecalhos = [
      'ID Avaliação', 'Data', 'Ciclo', 'Aluno', 'Idade', 'Sexo', 'Turma', 'Cidade/UF', 'Avaliador',
      'Massa (kg)', 'Estatura (cm)', 'Envergadura (cm)', 'Cintura (cm)', 'IMC (kg/m²)', 'Zona IMC', 'RCE', 'Zona RCE',
      'Corrida 6 min (m)', 'Abdominais 1 min (reps)', 'Corrida 20m (s)', 'Sentar e Alcançar (cm)',
      'Medicine Ball (cm)', 'Salto Horizontal (cm)', 'Quadrado 4x4 (s)', 'Adaptada (PcD)', 'Observações'
    ];
    const linhas = avals.map(av => {
      const m = av.medidas || {};
      const t = av.testes || {};
      const classifIMC = this.classificarSaudePROESP('imc', m.imc, av.alunoIdade || 14, av.alunoSexo || 'M');
      const classifRCE = this.classificarSaudePROESP('rce', m.relacaoCinturaEstatura, av.alunoIdade || 14, av.alunoSexo || 'M');
      return [
        av.id, av.dataAvaliacao, av.etiquetaCiclo || 'Padrão', av.alunoNome, av.alunoIdade, av.alunoSexo, av.alunoTurma || '-', `${av.cidade}/${av.estado}`, av.avaliadorNome,
        m.massaCorporal, m.estatura, m.envergadura, m.perimetroCintura, m.imc, classifIMC.status, m.relacaoCinturaEstatura, classifRCE.status,
        t.corrida6min ? t.corrida6min.melhor : '-',
        t.abdominais1min ? t.abdominais1min.melhor : '-',
        t.corrida20m ? t.corrida20m.melhor : '-',
        t.sentarAlcancar ? t.sentarAlcancar.melhor : '-',
        t.arremessoMedBall ? t.arremessoMedBall.melhor : '-',
        t.saltoHorizontal ? t.saltoHorizontal.melhor : '-',
        t.testeQuadrado ? t.testeQuadrado.melhor : '-',
        av.adaptada ? `Sim (${av.tipoDeficiencia || 'Adaptada'})` : 'Não',
        av.observacoes || '-'
      ];
    });
    this.exportarTabelaCSV('gymtrack_avaliacoes_proesp.csv', cabecalhos, linhas);
  },

  exportarAlunosCSV() {
    const alunos = this.getAlunos();
    const cabecalhos = ['ID Aluno', 'Nome Completo', 'CPF', 'Matrícula', 'Data Nascimento', 'Idade', 'Sexo', 'Escola', 'Turma', 'Turno', 'E-mail', 'Telefone', 'Status'];
    const linhas = alunos.map(a => [
      a.id, a.nome, a.cpf || '-', a.matricula || '-', a.dataNascimento || '-', a.idade || '-', a.sexo || '-', a.escola || '-', a.turma || '-', a.turno || '-', a.email || '-', a.telefone || '-', a.status || 'Ativo'
    ]);
    this.exportarTabelaCSV('gymtrack_alunos_proesp.csv', cabecalhos, linhas);
  }
};

if (typeof window !== 'undefined') {
  GymTrack.init();
  window.GymTrack = GymTrack;
}
