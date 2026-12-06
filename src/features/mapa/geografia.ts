import type { ChaveDoenca } from '@/design-system';
import type { Localizacao, TerrenoOutput } from '@/types/api';
import { temCulturaComDiagnostico } from '@/utils/diagnostico';
import { distanciaKm } from '@/utils/geo';

import { DIAS_ALERTA, RAIO_ALERTA_KM } from './constantes';
import type { Area, GrupoAproximado, RegistroPublico, Regiao } from './tipos';

const KM_POR_GRAU = 111.32;
const DIA_MS = 86_400_000;

export function areaDaRegiao(regiao: Regiao, margem = 0.15): Area {
  const meiaLat = (regiao.latitudeDelta / 2) * (1 + margem);
  const meiaLng = (regiao.longitudeDelta / 2) * (1 + margem);
  return {
    norte: regiao.latitude + meiaLat,
    sul: regiao.latitude - meiaLat,
    leste: regiao.longitude + meiaLng,
    oeste: regiao.longitude - meiaLng,
  };
}

export function areaAoRedor(ponto: Localizacao, km: number): Area {
  const dLat = km / KM_POR_GRAU;
  const dLng = km / (KM_POR_GRAU * Math.cos((ponto.latitude * Math.PI) / 180));
  return {
    norte: ponto.latitude + dLat,
    sul: ponto.latitude - dLat,
    leste: ponto.longitude + dLng,
    oeste: ponto.longitude - dLng,
  };
}

export function separarPorPrecisao(registros: RegistroPublico[]): {
  exatos: RegistroPublico[];
  grupos: GrupoAproximado[];
} {
  const exatos: RegistroPublico[] = [];
  const grupos = new Map<string, GrupoAproximado>();
  for (const r of registros) {
    if (r.precisao === 'exato' || !r.municipio) {
      exatos.push(r);
      continue;
    }
    const chave = `${r.municipio.codigo_ibge}:${r.doenca?.chave ?? 'saudavel'}`;
    const grupo = grupos.get(chave);
    if (grupo) grupo.registros.push(r);
    else grupos.set(chave, { chave, municipio: r.municipio, doenca: r.doenca, centro: r.localizacao, registros: [r] });
  }
  return { exatos, grupos: [...grupos.values()] };
}

export function terrenoMaisProximo(
  ponto: Localizacao,
  terrenos: TerrenoOutput[],
): { terreno: TerrenoOutput; km: number } | null {
  let melhor: { terreno: TerrenoOutput; km: number } | null = null;
  for (const terreno of terrenos) {
    const km = distanciaKm(ponto, terreno.localizacao);
    if (!melhor || km < melhor.km) melhor = { terreno, km };
  }
  return melhor;
}

export type ProximidadeDoTerreno = {
  terreno: TerrenoOutput;
  porDoenca: { chave: ChaveDoenca; nome: string; total: number; maisPertoKm: number; aproximado: boolean }[];
  total: number;
};

export function proximidadeDoTerreno(
  terreno: TerrenoOutput,
  registros: RegistroPublico[],
  agora = Date.now(),
): ProximidadeDoTerreno | null {
  if (!temCulturaComDiagnostico(terreno)) return null;

  const desde = agora - DIAS_ALERTA * DIA_MS;
  const porDoenca = new Map<ChaveDoenca, ProximidadeDoTerreno['porDoenca'][number]>();
  for (const r of registros) {
    if (!r.doenca || Date.parse(r.data_registro) < desde) continue;
    const km = distanciaKm(terreno.localizacao, r.localizacao);
    if (km > RAIO_ALERTA_KM) continue;
    const aproximado = r.precisao === 'municipio';
    const atual = porDoenca.get(r.doenca.chave);
    if (atual) {
      atual.total++;
      if (km < atual.maisPertoKm) {
        atual.maisPertoKm = km;
        atual.aproximado = aproximado;
      }
    } else {
      porDoenca.set(r.doenca.chave, { chave: r.doenca.chave, nome: r.doenca.nome, total: 1, maisPertoKm: km, aproximado });
    }
  }

  const lista = [...porDoenca.values()].sort((a, b) => b.total - a.total || a.maisPertoKm - b.maisPertoKm);
  return { terreno, porDoenca: lista, total: lista.reduce((s, d) => s + d.total, 0) };
}
