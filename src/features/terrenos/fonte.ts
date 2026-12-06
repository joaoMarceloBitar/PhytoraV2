import { listarMeusRegistros } from '@/services/registros';
import { listarTerrenos } from '@/services/terrenos';
import type { RegistroOutput, TerrenoOutput } from '@/types/api';

const DIAS_BUSCADOS = 365;

export type DadosTerrenos = {
  terrenos: TerrenoOutput[];
  registros: RegistroOutput[];
};

export interface FonteTerrenos {
  buscar(): Promise<DadosTerrenos>;
}

export const fonteTerrenos: FonteTerrenos = {
  async buscar() {
    const [terrenos, registros] = await Promise.all([listarTerrenos(), listarMeusRegistros(DIAS_BUSCADOS)]);
    return { terrenos, registros };
  },
};
