import type { ChaveDoenca } from '@/design-system';
import { buscarFeed, buscarResumo, type ConsultaFeed } from '@/services/mapa';
import type { RegistroPublicoOutput } from '@/types/api';

import { DOENCAS, MAX_GRAUS_PONTOS, MAX_GRAUS_RESUMO } from './constantes';
import type { FonteRegistros } from './fonte';
import type { Area, Filtros, RegistroPublico } from './tipos';

const CHAVES = new Set<string>(DOENCAS.map((d) => d.chave));

/**
 * A API recusa áreas maiores que um limite (em graus). Com o mapa muito
 * afastado, pede só o miolo da tela, em volta do centro.
 */
function limitar(area: Area, maxGraus: number): Area {
  const centroLat = (area.norte + area.sul) / 2;
  const centroLng = (area.leste + area.oeste) / 2;
  const meiaLat = Math.min((area.norte - area.sul) / 2, maxGraus / 2 - 1e-6);
  const meiaLng = Math.min((area.leste - area.oeste) / 2, maxGraus / 2 - 1e-6);
  return {
    norte: centroLat + meiaLat,
    sul: centroLat - meiaLat,
    leste: centroLng + meiaLng,
    oeste: centroLng - meiaLng,
  };
}

function consulta(area: Area, filtros: Filtros, maxGraus: number): ConsultaFeed {
  return {
    ...limitar(area, maxGraus),
    dias: filtros.dias,
    doenca: filtros.doenca === 'todas' ? undefined : filtros.doenca,
    saudaveis: filtros.saudaveis,
  };
}

/**
 * Doença que o app não conhece (catálogo da API mais novo que o app): o item
 * é descartado em vez de quebrar o mapa, que só sabe desenhar as conhecidas.
 */
function paraRegistroPublico(registro: RegistroPublicoOutput): RegistroPublico | null {
  if (registro.doenca && !CHAVES.has(registro.doenca.chave)) return null;
  return {
    ...registro,
    doenca: registro.doenca && { chave: registro.doenca.chave as ChaveDoenca, nome: registro.doenca.nome },
  };
}

/** Registros do mapa vindos da API (GET /registros e /registros/resumo). */
export const fonteApi: FonteRegistros = {
  async buscarRegistros(area, filtros) {
    const feed = await buscarFeed(consulta(area, filtros, MAX_GRAUS_PONTOS));
    return {
      registros: feed.registros
        .map(paraRegistroPublico)
        .filter((r): r is RegistroPublico => r !== null),
      truncado: feed.truncado,
    };
  },

  async resumirPorMunicipio(area, filtros) {
    return buscarResumo(consulta(area, filtros, MAX_GRAUS_RESUMO));
  },
};
