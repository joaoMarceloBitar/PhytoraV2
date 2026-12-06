import type { FeedRegistrosOutput, ResumoMunicipioOutput } from '@/types/api';

import { requisicao } from './api';

export type ConsultaFeed = {
  norte: number;
  sul: number;
  leste: number;
  oeste: number;
  dias: number;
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

export function buscarFeed(consulta: ConsultaFeed): Promise<FeedRegistrosOutput> {
  return requisicao<FeedRegistrosOutput>(`/registros?${queryString(consulta)}`, { autenticado: true });
}

export function buscarResumo(consulta: ConsultaFeed): Promise<ResumoMunicipioOutput[]> {
  return requisicao<ResumoMunicipioOutput[]>(`/registros/resumo?${queryString(consulta)}`, {
    autenticado: true,
  });
}
