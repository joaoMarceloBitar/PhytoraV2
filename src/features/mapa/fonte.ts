import { fonteApi } from './fonteApi';
import type { Area, Filtros, RegistroPublico, ResumoMunicipio } from './tipos';

export type ResultadoPontos = {
  /** Os mais recentes primeiro. */
  registros: RegistroPublico[];
  /** Havia mais registros na área do que o limite: a tela passa ao panorama. */
  truncado: boolean;
};

/**
 * De onde o mapa tira os registros. A tela só conhece esta interface; a
 * implementação lê a API (GET /registros e /registros/resumo).
 */
export interface FonteRegistros {
  buscarRegistros(area: Area, filtros: Filtros): Promise<ResultadoPontos>;
  resumirPorMunicipio(area: Area, filtros: Filtros): Promise<ResumoMunicipio[]>;
}

export const fonteRegistros: FonteRegistros = fonteApi;
