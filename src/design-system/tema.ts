import { alvoToque, espaco, paleta, raio, sombra, tipografia } from './tokens';

/** Par de cores para fundo e texto de um selo ou faixa. */
export type ParDeCores = { fundo: string; texto: string };

/** Cores de uma categoria no mapa: o marcador e um fundo suave para listas. */
export type CorDeCategoria = { cor: string; suave: string };

/** Chaves das doenças, iguais à `chave_modelo` da API. */
export type ChaveDoenca = 'ferrugem' | 'mancha_alvo' | 'mosaico' | 'septoria';

export type Tema = {
  nome: string;
  cores: {
    fundo: string;
    superficie: string;
    superficieSuave: string;
    borda: string;
    texto: string;
    textoSecundario: string;
    textoSobrePrimaria: string;
    primaria: string;
    primariaSuave: string;
    /** Fundo das áreas de marca (o topo creme da Início). */
    fundoMarca: string;
    /** Preenchimento que chama o olho: botão central das abas, cartão de destaque. */
    realce: string;
    /** O realce translúcido: halos e decorações. */
    realceSuave: string;
    textoSobreRealce: string;
    erro: string;
    sobreposicao: string;
  };
  /** Cor de cada doença no mapa. Letras e nomes ficam no domínio, não no tema. */
  doenca: Record<ChaveDoenca, CorDeCategoria> & { saudavel: CorDeCategoria };
  /** Selos de nível de risco e de proximidade. */
  risco: {
    alto: ParDeCores;
    moderado: ParDeCores;
    baixo: ParDeCores;
    indisponivel: ParDeCores;
  };
  /** Tons de selo genéricos. */
  tom: {
    neutro: ParDeCores;
    sucesso: ParDeCores;
    aviso: ParDeCores;
    perigo: ParDeCores;
    info: ParDeCores;
    /** O lima da marca: destaca um papel ("Autor do registro") entre selos neutros. */
    realce: ParDeCores;
  };
  mapa: {
    terreno: string;
    raio: string;
    raioFundo: string;
    linha: string;
    grupo: string;
  };
  abas: {
    fundo: string;
    ativo: string;
    inativo: string;
  };
  espaco: typeof espaco;
  raio: typeof raio;
  tipografia: typeof tipografia;
  sombra: typeof sombra;
  alvoToque: number;
};

/** Tema atual do app: superfícies claras sobre a marca verde. */
export const temaPadrao: Tema = {
  nome: 'padrao',
  cores: {
    fundo: paleta.branco,
    superficie: paleta.branco,
    superficieSuave: paleta.verde50,
    borda: paleta.cinza200,
    texto: paleta.verde950,
    textoSecundario: paleta.cinza600,
    textoSobrePrimaria: paleta.branco,
    primaria: paleta.verde800,
    primariaSuave: paleta.verde100,
    fundoMarca: paleta.creme,
    realce: paleta.lima,
    realceSuave: 'rgba(176, 209, 130, 0.45)',
    textoSobreRealce: paleta.verde900,
    erro: paleta.vermelho,
    sobreposicao: 'rgba(21, 33, 27, 0.82)',
  },
  doenca: {
    ferrugem: { cor: paleta.laranja, suave: paleta.laranjaClaro },
    mancha_alvo: { cor: paleta.roxo, suave: paleta.roxoClaro },
    mosaico: { cor: paleta.azul, suave: paleta.azulClaro },
    septoria: { cor: paleta.marrom, suave: paleta.marromClaro },
    saudavel: { cor: paleta.verdeFolha, suave: paleta.verdeFolhaClaro },
  },
  risco: {
    alto: { fundo: paleta.vermelho, texto: paleta.branco },
    moderado: { fundo: paleta.ambar, texto: paleta.ambarEscuro },
    baixo: { fundo: paleta.verde100, texto: paleta.verde600 },
    indisponivel: { fundo: paleta.cinza100, texto: paleta.cinza700 },
  },
  tom: {
    neutro: { fundo: paleta.cinza100, texto: paleta.cinza700 },
    sucesso: { fundo: paleta.verdeFolhaClaro, texto: paleta.verde600 },
    aviso: { fundo: paleta.ambarClaro, texto: paleta.ambarEscuro },
    perigo: { fundo: paleta.vermelhoClaro, texto: paleta.vermelho },
    info: { fundo: paleta.azulClaro, texto: paleta.azul },
    realce: { fundo: paleta.lima, texto: paleta.verde900 },
  },
  mapa: {
    terreno: paleta.verde800,
    raio: paleta.verde800,
    raioFundo: 'rgba(44, 71, 62, 0.08)',
    linha: paleta.verde800,
    grupo: paleta.verde800,
  },
  abas: {
    fundo: paleta.verde950,
    ativo: paleta.lima,
    inativo: paleta.cinza300,
  },
  espaco,
  raio,
  tipografia,
  sombra,
  alvoToque,
};

/**
 * Superfícies escuras (a parte de baixo da Início). Não é um "modo escuro" do
 * app inteiro: é usado em trechos de tela, com `<TemaProvider tema={temaEscuro}>`,
 * e os componentes do design system se adaptam sozinhos.
 */
export const temaEscuro: Tema = {
  ...temaPadrao,
  nome: 'escuro',
  cores: {
    fundo: paleta.verde900,
    superficie: paleta.verde800,
    superficieSuave: paleta.verdeNoite,
    borda: 'rgba(217, 217, 217, 0.2)',
    texto: paleta.creme,
    textoSecundario: paleta.cinza300,
    textoSobrePrimaria: paleta.verde900,
    primaria: paleta.lima,
    primariaSuave: 'rgba(176, 209, 130, 0.14)',
    fundoMarca: paleta.creme,
    realce: paleta.lima,
    realceSuave: 'rgba(176, 209, 130, 0.18)',
    textoSobreRealce: paleta.verde900,
    erro: paleta.salmao,
    sobreposicao: 'rgba(14, 23, 18, 0.85)',
  },
  doenca: {
    ferrugem: { cor: paleta.laranjaSobreEscuro, suave: 'rgba(242, 166, 90, 0.14)' },
    mancha_alvo: { cor: paleta.roxoSobreEscuro, suave: 'rgba(201, 179, 238, 0.14)' },
    mosaico: { cor: paleta.azulSobreEscuro, suave: 'rgba(140, 200, 224, 0.14)' },
    septoria: { cor: paleta.marromSobreEscuro, suave: 'rgba(217, 179, 140, 0.14)' },
    saudavel: { cor: paleta.lima, suave: 'rgba(176, 209, 130, 0.14)' },
  },
  tom: {
    neutro: { fundo: 'rgba(217, 217, 217, 0.12)', texto: paleta.cinza300 },
    sucesso: { fundo: 'rgba(176, 209, 130, 0.14)', texto: paleta.lima },
    aviso: { fundo: 'rgba(242, 166, 90, 0.14)', texto: paleta.laranjaSobreEscuro },
    perigo: { fundo: 'rgba(255, 180, 168, 0.14)', texto: paleta.salmao },
    info: { fundo: 'rgba(140, 200, 224, 0.14)', texto: paleta.azulSobreEscuro },
    realce: { fundo: paleta.lima, texto: paleta.verde900 },
  },
};
