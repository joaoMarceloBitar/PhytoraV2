import { listarMeusRegistros } from '@/services/registros';
import { listarTerrenos } from '@/services/terrenos';
import type { RegistroOutput, TerrenoOutput } from '@/types/api';

/** Um ano: o histórico mostra os últimos mesmo se o usuário ficou meses sem analisar. */
const DIAS_BUSCADOS = 365;

export type DadosInicio = {
  /** Os mais recentes primeiro. */
  registros: RegistroOutput[];
  terrenos: TerrenoOutput[];
};

/**
 * De onde a Início tira os dados. A tela só conhece esta interface; a
 * implementação lê a API (GET /registros/meus e /terrenos).
 */
export interface FonteInicio {
  buscar(): Promise<DadosInicio>;
}

export const fonteInicio: FonteInicio = {
  async buscar() {
    const [registros, terrenos] = await Promise.all([listarMeusRegistros(DIAS_BUSCADOS), listarTerrenos()]);
    return { registros, terrenos };
  },
};
