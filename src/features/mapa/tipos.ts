import type { ChaveDoenca } from '@/design-system';
import type { Localizacao, MunicipioOutput } from '@/types/api';

export type Area = { norte: number; sul: number; leste: number; oeste: number };

export type Periodo = 7 | 14 | 30;

export type Filtros = {
  dias: Periodo;
  doenca: ChaveDoenca | 'todas';
  saudaveis: boolean;
};

export type RegistroPublico = {
  id_registro: string;
  doenca: { chave: ChaveDoenca; nome: string } | null;
  cultura: string;
  data_registro: string;
  confianca: number;
  foto_url: string;
  precisao: 'exato' | 'municipio';
  localizacao: Localizacao;
  municipio: MunicipioOutput | null;
  total_comentarios: number;
};

export type ResumoMunicipio = {
  municipio: MunicipioOutput;
  centro: Localizacao;
  total: number;
};

export type GrupoAproximado = {
  chave: string;
  municipio: MunicipioOutput;
  doenca: RegistroPublico['doenca'];
  centro: Localizacao;
  registros: RegistroPublico[];
};

export type Regiao = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

export interface ControleMapa {
  animarPara(regiao: Regiao, duracaoMs: number): void;
}
