import type { ChaveDoenca } from '@/design-system';
import type { Localizacao, MunicipioOutput } from '@/types/api';

/** Retângulo visível do mapa, em graus. */
export type Area = { norte: number; sul: number; leste: number; oeste: number };

export type Periodo = 7 | 14 | 30;

export type Filtros = {
  dias: Periodo;
  /** Uma doença ou todas. */
  doenca: ChaveDoenca | 'todas';
  saudaveis: boolean;
};

/**
 * Registro como os outros usuários veem: sem autor, sem terreno e, se a conta
 * de quem registrou está em modo anônimo, só com o município.
 */
export type RegistroPublico = {
  id_registro: string;
  /** Nulo = folha saudável. */
  doenca: { chave: ChaveDoenca; nome: string } | null;
  cultura: string;
  data_registro: string;
  confianca: number;
  /** Relativa ao endereço da API. */
  foto_url: string;
  /** `municipio`: conta anônima; `localizacao` é o centro do município. */
  precisao: 'exato' | 'municipio';
  localizacao: Localizacao;
  municipio: MunicipioOutput | null;
  total_comentarios: number;
};

/** Contagem de um município, para o panorama com o mapa afastado. */
export type ResumoMunicipio = {
  municipio: MunicipioOutput;
  centro: Localizacao;
  total: number;
};

/**
 * Registros anônimos da mesma doença no mesmo município. Todos ficam no
 * centro do município, então viram um marcador só, com a contagem.
 */
export type GrupoAproximado = {
  chave: string;
  municipio: MunicipioOutput;
  doenca: RegistroPublico['doenca'];
  centro: Localizacao;
  registros: RegistroPublico[];
};

/**
 * Pedaço do mapa na tela: centro e tamanho em graus. Mesmo formato do
 * `Region` do react-native-maps, mas sem depender dele (o mapa tem dois
 * motores, ver componentes/MapaRegiao.tsx).
 */
export type Regiao = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

/** O que a tela pode mandar o mapa fazer, qualquer que seja o motor. */
export interface ControleMapa {
  /** Leva o mapa até a região, animando por `duracaoMs` (0 = sem animação). */
  animarPara(regiao: Regiao, duracaoMs: number): void;
}
