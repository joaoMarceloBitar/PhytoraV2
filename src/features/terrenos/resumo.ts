import type { ProximidadeDoTerreno } from '@/features/mapa/geografia';
import type { RegistroOutput, TerrenoOutput } from '@/types/api';
import {
  categoriaDoRegistro,
  nomeDoResultado,
  temCulturaComDiagnostico,
  type CategoriaRegistro,
} from '@/utils/diagnostico';
import { formatarArea, formatarMunicipio, formatarNomeCultura } from '@/utils/formatar';

/** Janela das análises de cada terreno (a mesma da Início). */
export const DIAS_DO_RESUMO = 30;

const DIA_MS = 86_400_000;
const dois = (n: number) => String(n).padStart(2, '0');

/**
 * Doença a até 15 km nos últimos 7 dias (regra do mapa). `semDiagnostico`:
 * nenhuma cultura ativa que o modelo reconhece. `verificando`: a busca da
 * região ainda não voltou (ou falhou), e o selo não aparece.
 */
export type SituacaoTerreno = 'doencaPorPerto' | 'semDoencaPorPerto' | 'semDiagnostico' | 'verificando';

export type ResumoTerreno = {
  terreno: TerrenoOutput;
  /** "Santa Maria/RS · 18 ha" */
  detalhes: string;
  /** "Soja", "Trigo". */
  culturas: string[];
  situacao: SituacaoTerreno;
  /** Casos por perto, quando `situacao` é `doencaPorPerto`. */
  casosPorPerto: number;
  /** Análises conclusivas nos últimos 30 dias (as inconclusivas ficam fora das contas). */
  analises: { total: number; saudaveis: number; comDoenca: number; percentualSaudavel: number | null };
  /** A análise mais recente do terreno, inclusive inconclusiva. */
  ultima: { nome: string; categoria: CategoriaRegistro; data: string } | null;
};

export type ResumoTerrenos = {
  totais: {
    /** Soma das áreas informadas; nulo se nenhum terreno tem. */
    areaHa: number | null;
    culturasAtivas: number;
    analises: number;
  };
  /** O mais afetado primeiro. */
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

/**
 * Ordem da lista: primeiro quem teve mais análises com doença no período,
 * depois a análise mais recente; terrenos sem cultura diagnosticável por
 * último. Usa só os dados do próprio usuário, para a lista não pular quando
 * a busca da região chega depois.
 */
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

/**
 * Tudo que a aba Terrenos mostra, a partir dos terrenos ativos, dos registros
 * do usuário (os mais recentes primeiro) e da proximidade de doenças.
 */
export function resumirTerrenos(
  terrenos: TerrenoOutput[],
  registros: RegistroOutput[],
  proximidades: ProximidadeDoTerreno[] | null,
  agora = Date.now(),
): ResumoTerrenos {
  const desde = agora - DIAS_DO_RESUMO * DIA_MS;

  // Registros de terrenos arquivados ficam de fora: não há cartão para eles.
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
      // Arredonda para uma casa: 12.3 + 24.2 não vira 36.50000000000001.
      areaHa: comArea.length > 0 ? Math.round(area * 10) / 10 : null,
      culturasAtivas: terrenos.reduce((soma, t) => soma + t.culturas_ativas.length, 0),
      analises: resumos.reduce((soma, r) => soma + r.analises.total, 0),
    },
    terrenos: resumos,
  };
}
