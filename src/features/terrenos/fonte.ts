import { listarMeusRegistros } from '@/services/registros';
import { listarTerrenos } from '@/services/terrenos';
import type { RegistroOutput, TerrenoOutput } from '@/types/api';

/** Um ano: a "última análise" aparece mesmo se o terreno ficou meses sem foto. */
const DIAS_BUSCADOS = 365;

export type DadosTerrenos = {
  terrenos: TerrenoOutput[];
  /** Os mais recentes primeiro. */
  registros: RegistroOutput[];
};

/**
 * De onde a aba Terrenos tira os dados. A tela só conhece esta interface; a
 * implementação lê a API (GET /terrenos e /registros/meus).
 */
export interface FonteTerrenos {
  buscar(): Promise<DadosTerrenos>;
}

export const fonteTerrenos: FonteTerrenos = {
  async buscar() {
    const [terrenos, registros] = await Promise.all([listarTerrenos(), listarMeusRegistros(DIAS_BUSCADOS)]);
    return { terrenos, registros };
  },
};
