import type { ChaveDoenca } from '@/design-system';

/**
 * Abaixo deste valor o resultado é inconclusivo: fica fora do mapa e dos
 * alertas. O mesmo `REGISTRO_CONFIANCA_MINIMA` da API.
 */
export const LIMIAR_CONFIANCA = 0.6;

/** O que a tela diz de cada resultado conclusivo. */
export type ConteudoDoResultado = {
  /** Selo acima do nome: o tipo de problema. */
  tipo: string;
  resumo: string;
  /** Título e itens do primeiro cartão. */
  tituloLista: string;
  itens: string[];
  /** Título e passos do segundo cartão. */
  tituloPassos: string;
  passos: string[];
};

const AGRONOMO = 'Aplique fungicida com orientação de um agrônomo';

export const CONTEUDO: Record<ChaveDoenca | 'saudavel', ConteudoDoResultado> = {
  ferrugem: {
    tipo: 'Doença fúngica',
    resumo: 'Doença fúngica que aparece como pontos alaranjados ou ferruginosos na folha.',
    tituloLista: 'Como reconhecer',
    itens: [
      'Manchas arredondadas e amareladas',
      'Pústulas alaranjadas ou marrom-avermelhadas',
      'Folhas sem vigor e descoloridas',
    ],
    tituloPassos: 'O que fazer agora',
    passos: ['Isole as folhas afetadas', 'Reduza a umidade na área', AGRONOMO],
  },
  mancha_alvo: {
    tipo: 'Doença fúngica',
    resumo: 'Lesões circulares com o centro mais claro e a borda escura, como um alvo.',
    tituloLista: 'Como reconhecer',
    itens: [
      'Lesões em formato de alvo',
      'Centro claro e bordas mais escuras',
      'Manchas que avançam pelas folhas',
    ],
    tituloPassos: 'O que fazer agora',
    passos: [
      'Remova as folhas com sintomas avançados',
      'Melhore a circulação de ar entre as plantas',
      AGRONOMO,
    ],
  },
  mosaico: {
    tipo: 'Virose',
    resumo: 'Padrões de claro e escuro e descoloração irregular, sinal de possível infecção por vírus.',
    tituloLista: 'Como reconhecer',
    itens: [
      'Padrões claros e escuros em mosaico',
      'Descoloração irregular nas folhas',
      'Planta crescendo menos',
    ],
    tituloPassos: 'O que fazer agora',
    passos: [
      'Elimine as plantas com sintomas',
      'Controle os insetos que espalham o vírus',
      'Acompanhe a lavoura com frequência',
    ],
  },
  septoria: {
    tipo: 'Doença fúngica',
    resumo: 'Manchas pequenas e circulares, com bordas escuras e o centro mais claro.',
    tituloLista: 'Como reconhecer',
    itens: [
      'Manchas circulares com bordas escuras',
      'Centro mais claro',
      'Manchas que avançam pelas folhas',
    ],
    tituloPassos: 'O que fazer agora',
    passos: [
      'Remova as folhas com sintomas avançados',
      'Melhore a circulação de ar entre as plantas',
      AGRONOMO,
    ],
  },
  saudavel: {
    tipo: 'Sem doença',
    resumo: 'O modelo não encontrou sinais de ferrugem, mancha-alvo, mosaico nem septoria nesta folha.',
    tituloLista: 'O que o modelo procurou',
    itens: ['Ferrugem asiática', 'Mancha-alvo', 'Mosaico', 'Septoria'],
    tituloPassos: 'Continue de olho',
    passos: [
      'Fotografe de novo se aparecerem manchas',
      'Acompanhe os alertas da região no mapa',
    ],
  },
};

/** Para o inconclusivo: o que muda o resultado é a foto. */
export const DICAS_DE_FOTO = [
  'Chegue perto: a folha deve ocupar quase toda a foto',
  'Use luz natural, sem sombra forte nem flash',
  'Foque numa folha só, com as manchas à vista',
];
