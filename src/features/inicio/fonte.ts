import { listarMeusRegistros } from '@/services/registros';
import { listarTerrenos } from '@/services/terrenos';
import type { RegistroOutput, TerrenoOutput } from '@/types/api';

const DIAS_BUSCADOS = 365;

export type DadosInicio = {
  registros: RegistroOutput[];
  terrenos: TerrenoOutput[];
};

export interface FonteInicio {
  buscar(): Promise<DadosInicio>;
}

export const fonteInicio: FonteInicio = {
  async buscar() {
    const [registros, terrenos] = await Promise.all([listarMeusRegistros(DIAS_BUSCADOS), listarTerrenos()]);
    return { registros, terrenos };
  },
};
