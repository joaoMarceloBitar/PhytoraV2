import { fonteApi } from './fonteApi';
import type { Area, Filtros, RegistroPublico, ResumoMunicipio } from './tipos';

export type ResultadoPontos = {
  registros: RegistroPublico[];
  truncado: boolean;
};

export interface FonteRegistros {
  buscarRegistros(area: Area, filtros: Filtros): Promise<ResultadoPontos>;
  resumirPorMunicipio(area: Area, filtros: Filtros): Promise<ResumoMunicipio[]>;
}

export const fonteRegistros: FonteRegistros = fonteApi;
