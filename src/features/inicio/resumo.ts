import type { Localizacao, RegistroOutput, TerrenoOutput } from '@/types/api';
import { categoriaDoRegistro, nomeDoResultado, type CategoriaRegistro } from '@/utils/diagnostico';

export const DIAS_DO_RESUMO = 30;
export const SEMANAS_DO_GRAFICO = 5;
export const ITENS_DO_HISTORICO = 5;

const DIA_MS = 86_400_000;
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export type Semana = {
  rotulo: string;
  saudaveis: number;
  comDoenca: number;
};

export type Estatisticas = {
  total: number;
  saudaveis: number;
  comDoenca: number;
  inconclusivas: number;
  doencasDiferentes: number;
  percentualSaudavel: number | null;
  semanas: Semana[];
};

export type Campos = {
  terrenos: number;
  areaHa: number | null;
  municipio: string | null;
};

export type { CategoriaRegistro };

export type ItemHistorico = {
  id: string;
  dia: string;
  mes: string;
  quando: string;
  nome: string;
  categoria: CategoriaRegistro;
  terreno: string;
  cultura: string;
  confianca: string;
  fotoUrl: string;
  localizacao: Localizacao;
  noMapa: boolean;
};

export type ResumoInicio = {
  campos: Campos;
  estatisticas: Estatisticas;
  historico: ItemHistorico[];
};

const dois = (n: number) => String(n).padStart(2, '0');

function estatisticas(registros: RegistroOutput[], agora: number): Estatisticas {
  const desde = agora - DIAS_DO_RESUMO * DIA_MS;
  let saudaveis = 0;
  let comDoenca = 0;
  let inconclusivas = 0;
  const doencas = new Set<string>();

  const hoje = new Date(agora);
  const fimDeHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1).getTime();
  const semanas: Semana[] = Array.from({ length: SEMANAS_DO_GRAFICO }, (_, i) => {
    const inicio = new Date(fimDeHoje - (SEMANAS_DO_GRAFICO - i) * 7 * DIA_MS);
    return { rotulo: `${dois(inicio.getDate())}/${dois(inicio.getMonth() + 1)}`, saudaveis: 0, comDoenca: 0 };
  });

  for (const r of registros) {
    const quando = Date.parse(r.data_registro);

    if (!r.inconclusivo) {
      const semana = SEMANAS_DO_GRAFICO - 1 - Math.floor((fimDeHoje - quando) / (7 * DIA_MS));
      if (semana >= 0 && semana < SEMANAS_DO_GRAFICO) {
        if (r.doenca) semanas[semana]!.comDoenca++;
        else semanas[semana]!.saudaveis++;
      }
    }

    if (quando < desde) continue;
    if (r.inconclusivo) inconclusivas++;
    else if (r.doenca) {
      comDoenca++;
      doencas.add(r.doenca.id_doenca);
    } else saudaveis++;
  }

  const total = saudaveis + comDoenca;
  return {
    total,
    saudaveis,
    comDoenca,
    inconclusivas,
    doencasDiferentes: doencas.size,
    percentualSaudavel: total > 0 ? Math.round((saudaveis / total) * 100) : null,
    semanas,
  };
}

function campos(terrenos: TerrenoOutput[]): Campos {
  const comArea = terrenos.filter((t) => t.area_hectares != null);
  const area = comArea.reduce((soma, t) => soma + t.area_hectares!, 0);
  const primeiro = terrenos[0]?.municipio;
  return {
    terrenos: terrenos.length,
    areaHa: comArea.length > 0 ? Math.round(area * 10) / 10 : null,
    municipio: primeiro?.nome ?? null,
  };
}

function itemDoHistorico(r: RegistroOutput, nomesDosTerrenos: Map<string, string>): ItemHistorico {
  const d = new Date(r.data_registro);
  return {
    id: r.id_registro,
    dia: dois(d.getDate()),
    mes: MESES[d.getMonth()]!,
    quando: `${dois(d.getDate())}/${dois(d.getMonth() + 1)} · ${dois(d.getHours())}:${dois(d.getMinutes())}`,
    nome: nomeDoResultado(r),
    categoria: categoriaDoRegistro(r),
    terreno: nomesDosTerrenos.get(r.id_terreno) ?? 'Terreno arquivado',
    cultura: r.cultura.nome,
    confianca: `${Math.round(r.confianca * 100)}%`,
    fotoUrl: r.foto_url,
    localizacao: r.localizacao,
    noMapa: !r.inconclusivo,
  };
}

export function resumirInicio(
  registros: RegistroOutput[],
  terrenos: TerrenoOutput[],
  agora = Date.now(),
): ResumoInicio {
  const nomes = new Map(terrenos.map((t) => [t.id_terreno, t.nome]));
  return {
    campos: campos(terrenos),
    estatisticas: estatisticas(registros, agora),
    historico: registros.slice(0, ITENS_DO_HISTORICO).map((r) => itemDoHistorico(r, nomes)),
  };
}

export function dataPorExtenso(agora = new Date()): string {
  const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const meses = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
  ];
  return `${dias[agora.getDay()]}, ${agora.getDate()} de ${meses[agora.getMonth()]}`;
}
