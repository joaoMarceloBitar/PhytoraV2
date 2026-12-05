import type { FeedRegistrosOutput, ResumoMunicipioOutput } from '@/types/api';

import { requisicao } from './api';

/** Área em graus e filtros do feed, no formato da query string da API. */
export type ConsultaFeed = {
  norte: number;
  sul: number;
  leste: number;
  oeste: number;
  dias: number;
  /** Chave do modelo; ausente = todas as doenças. */
  doenca?: string;
  saudaveis: boolean;
};

function queryString(consulta: ConsultaFeed): string {
  const parametros = new URLSearchParams({
    norte: consulta.norte.toFixed(6),
    sul: consulta.sul.toFixed(6),
    leste: consulta.leste.toFixed(6),
    oeste: consulta.oeste.toFixed(6),
    dias: String(consulta.dias),
    saudaveis: String(consulta.saudaveis),
  });
  if (consulta.doenca) parametros.set('doenca', consulta.doenca);
  return parametros.toString();
}

/** Registros públicos na área (até 300, os mais recentes primeiro). */
export function buscarFeed(consulta: ConsultaFeed): Promise<FeedRegistrosOutput> {
  return requisicao<FeedRegistrosOutput>(`/registros?${queryString(consulta)}`, { autenticado: true });
}

/** Total de registros por município cujo centro está na área. */
export function buscarResumo(consulta: ConsultaFeed): Promise<ResumoMunicipioOutput[]> {
  return requisicao<ResumoMunicipioOutput[]>(`/registros/resumo?${queryString(consulta)}`, {
    autenticado: true,
  });
}
