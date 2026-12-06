import type { ProximidadeDoTerreno } from '@/features/mapa/geografia';
import type { RegistroOutput, TerrenoOutput } from '@/types/api';
import {
  categoriaDoRegistro,
  nomeDoResultado,
  temCulturaComDiagnostico,
  type CategoriaRegistro,
} from '@/utils/diagnostico';
import { formatarArea, formatarMunicipio, formatarNomeCultura } from '@/utils/formatar';

export const DIAS_DO_RESUMO = 30;

const DIA_MS = 86_400_000;
const dois = (n: number) => String(n).padStart(2, '0');

export type SituacaoTerreno = 'doencaPorPerto' | 'semDoencaPorPerto' | 'semDiagnostico' | 'verificando';

export type ResumoTerreno = {
  terreno: TerrenoOutput;
  detalhes: string;
  culturas: string[];
  situacao: SituacaoTerreno;
  casosPorPerto: number;
  analises: { total: number; saudaveis: number; comDoenca: number; percentualSaudavel: number | null };
  ultima: { nome: string; categoria: CategoriaRegistro; data: string } | null;
};

export type ResumoTerrenos = {
  totais: {
    areaHa: number | null;
    culturasAtivas: number;
    analises: number;
  };
  terrenos: ResumoTerreno[];
};

function situacaoDe(terreno: TerrenoOutput, proximidades: ProximidadeDoTerreno[] | null): SituacaoTerreno {
  if (!temCulturaComDiagnostico(terreno)) return 'semDiagnostico';
  if (!proximidades) return 'verificando';
  const p = proximidades.find((x) => x.terreno.id_terreno === terreno.id_terreno);
  return p && p.total > 0 ? 'doencaPorPerto' : 'semDoencaPorPerto';
}

function resumoDoTerreno(
  terreno: TerrenoOutput,
  registros: RegistroOutput[],
  proximidades: ProximidadeDoTerreno[] | null,
  desde: number,
): ResumoTerreno {
  let saudaveis = 0;
  let comDoenca = 0;
  for (const r of registros) {
    if (r.inconclusivo || Date.parse(r.data_registro) < desde) continue;
    if (r.doenca) comDoenca++;
    else saudaveis++;
  }
  const total = saudaveis + comDoenca;

  const ultimo = registros[0];
  const data = ultimo ? new Date(ultimo.data_registro) : null;

  return {
    terreno,
    detalhes: [
      formatarMunicipio(terreno.municipio),
      terreno.area_hectares != null ? formatarArea(terreno.area_hectares) : null,
    ]
      .filter(Boolean)
      .join(' · '),
    culturas: terreno.culturas_ativas.map((c) => formatarNomeCultura(c.cultura.nome)),
    situacao: situacaoDe(terreno, proximidades),
    casosPorPerto: proximidades?.find((x) => x.terreno.id_terreno === terreno.id_terreno)?.total ?? 0,
    analises: {
      total,
      saudaveis,
      comDoenca,
      percentualSaudavel: total > 0 ? Math.round((saudaveis / total) * 100) : null,
    },
    ultima:
      ultimo && data
        ? {
            nome: nomeDoResultado(ultimo),
            categoria: categoriaDoRegistro(ultimo),
            data: `${dois(data.getDate())}/${dois(data.getMonth() + 1)}`,
          }
        : null,
  };
}

function maisAfetadoPrimeiro(a: ResumoTerreno, b: ResumoTerreno, ultimaData: Map<string, number>): number {
  const semA = a.situacao === 'semDiagnostico' ? 1 : 0;
  const semB = b.situacao === 'semDiagnostico' ? 1 : 0;
  return (
    semA - semB ||
    b.analises.comDoenca - a.analises.comDoenca ||
    (ultimaData.get(b.terreno.id_terreno) ?? 0) - (ultimaData.get(a.terreno.id_terreno) ?? 0) ||
    a.terreno.nome.localeCompare(b.terreno.nome, 'pt-BR')
  );
}

export function resumirTerrenos(
  terrenos: TerrenoOutput[],
  registros: RegistroOutput[],
  proximidades: ProximidadeDoTerreno[] | null,
  agora = Date.now(),
): ResumoTerrenos {
  const desde = agora - DIAS_DO_RESUMO * DIA_MS;

  const porTerreno = new Map<string, RegistroOutput[]>(terrenos.map((t) => [t.id_terreno, []]));
  for (const r of registros) porTerreno.get(r.id_terreno)?.push(r);

  const ultimaData = new Map<string, number>();
  for (const [id, lista] of porTerreno) if (lista[0]) ultimaData.set(id, Date.parse(lista[0].data_registro));

  const resumos = terrenos.map((t) => resumoDoTerreno(t, porTerreno.get(t.id_terreno)!, proximidades, desde));
  resumos.sort((a, b) => maisAfetadoPrimeiro(a, b, ultimaData));

  const comArea = terrenos.filter((t) => t.area_hectares != null);
  const area = comArea.reduce((soma, t) => soma + t.area_hectares!, 0);

  return {
    totais: {
      areaHa: comArea.length > 0 ? Math.round(area * 10) / 10 : null,
      culturasAtivas: terrenos.reduce((soma, t) => soma + t.culturas_ativas.length, 0),
      analises: resumos.reduce((soma, r) => soma + r.analises.total, 0),
    },
    terrenos: resumos,
  };
}
