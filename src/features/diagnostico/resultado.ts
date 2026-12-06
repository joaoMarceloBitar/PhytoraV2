import type { ChaveDoenca } from '@/design-system';
import { DOENCAS, NOME_SAUDAVEL } from '@/features/mapa/constantes';
import type { DiagnosticResponse } from '@/services/inference';
import type { MunicipioOutput, RegistroOutput } from '@/types/api';

import { LIMIAR_CONFIANCA } from './conteudo';

export type ClasseConhecida = ChaveDoenca | 'saudavel';

export type Previsao = { classe: string; nome: string; confianca: number };

export type Resultado = {
  categoria: ClasseConhecida | 'inconclusivo';
  classe: string;
  nome: string;
  confianca: number;
  previsoes: Previsao[];
  salvo: { idTerreno: string; municipio: MunicipioOutput | null; data: string; cultura: string } | null;
};

const CHAVES = new Set<string>(DOENCAS.map((d) => d.chave));

export function nomeDaClasse(classe: string): string {
  if (classe === 'saudavel') return NOME_SAUDAVEL;
  return DOENCAS.find((d) => d.chave === classe)?.nome ?? classe;
}

const conhecida = (classe: string): classe is ClasseConhecida => classe === 'saudavel' || CHAVES.has(classe);

function montar(
  classe: string,
  confianca: number,
  previsoes: { classe: string; confianca: number }[],
  inconclusivo: boolean,
  salvo: Resultado['salvo'],
): Resultado {
  return {
    categoria: inconclusivo || !conhecida(classe) ? 'inconclusivo' : classe,
    classe,
    nome: nomeDaClasse(classe),
    confianca,
    previsoes: [...previsoes]
      .sort((a, b) => b.confianca - a.confianca)
      .map((p) => ({ ...p, nome: nomeDaClasse(p.classe) })),
    salvo,
  };
}

export function resultadoDoRegistro(r: RegistroOutput): Resultado {
  return montar(r.classe_modelo, r.confianca, r.top_predicoes, r.inconclusivo, {
    idTerreno: r.id_terreno,
    municipio: r.municipio,
    data: r.data_registro,
    cultura: r.cultura.nome,
  });
}

export function resultadoDaAnalise(d: DiagnosticResponse): Resultado {
  return montar(
    d.predictedClass,
    d.confidence,
    d.topPredictions.map((p) => ({ classe: p.class, confianca: p.confidence })),
    d.confidence < LIMIAR_CONFIANCA,
    null,
  );
}
