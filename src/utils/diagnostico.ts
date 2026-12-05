import type { ChaveDoenca } from '@/design-system';
import type { CulturaPlantadaOutput, RegistroOutput, TerrenoOutput } from '@/types/api';

/** Única cultura com modelo treinado (ver docs/v2-proposta.md). */
export const CULTURA_COM_DIAGNOSTICO = 'soja';

const CHAVES_DOENCA: readonly ChaveDoenca[] = ['ferrugem', 'mancha_alvo', 'mosaico', 'septoria'];

/** Categoria visual do registro: a doença, saudável ou inconclusivo. */
export type CategoriaRegistro = ChaveDoenca | 'saudavel' | 'inconclusivo';

export function categoriaDoRegistro(r: RegistroOutput): CategoriaRegistro {
  if (r.inconclusivo) return 'inconclusivo';
  if (!r.doenca) return 'saudavel';
  // A classe do modelo é a mesma chave da doença no catálogo (chave_modelo).
  return (CHAVES_DOENCA as readonly string[]).includes(r.classe_modelo)
    ? (r.classe_modelo as ChaveDoenca)
    : 'inconclusivo';
}

/** "Ferrugem Asiática", "Saudável" ou "Inconclusivo". */
export function nomeDoResultado(r: RegistroOutput): string {
  if (r.inconclusivo) return 'Inconclusivo';
  return r.doenca?.nome ?? 'Saudável';
}

/** O terreno tem alguma cultura ativa que o modelo sabe diagnosticar. */
export const temCulturaComDiagnostico = (terreno: TerrenoOutput) =>
  terreno.culturas_ativas.some((c) => c.cultura.nome === CULTURA_COM_DIAGNOSTICO);

/** Parâmetros da rota /diagnostico/foto. Todos texto, como toda rota. */
export type ParamsDiagnostico = {
  id_cultura_plantada: string;
  id_terreno: string;
  terreno_nome: string;
  /** Ponto do terreno: para avisar quando a foto está longe dele. */
  terreno_latitude: string;
  terreno_longitude: string;
};

export function paramsDoDiagnostico(
  terreno: Pick<TerrenoOutput, 'id_terreno' | 'nome' | 'localizacao'>,
  cultura: CulturaPlantadaOutput,
): ParamsDiagnostico {
  return {
    id_cultura_plantada: cultura.id_cultura_plantada,
    id_terreno: terreno.id_terreno,
    terreno_nome: terreno.nome,
    terreno_latitude: String(terreno.localizacao.latitude),
    terreno_longitude: String(terreno.localizacao.longitude),
  };
}
