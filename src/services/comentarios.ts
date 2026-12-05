import type { ComentarioOutput, ComentariosOutput } from '@/types/api';

import { requisicao } from './api';

/** Igual ao limite da API (e ao CHECK do banco). */
export const TAMANHO_MAXIMO_COMENTARIO = 500;

/** Comentários da ocorrência, do mais antigo para o mais novo. */
export async function listarComentarios(idRegistro: string): Promise<ComentarioOutput[]> {
  const resposta = await requisicao<ComentariosOutput>(`/registros/${idRegistro}/comentarios`, {
    autenticado: true,
  });
  return resposta.comentarios;
}

export function comentar(idRegistro: string, texto: string): Promise<ComentarioOutput> {
  return requisicao<ComentarioOutput>(`/registros/${idRegistro}/comentarios`, {
    method: 'POST',
    body: { texto },
    autenticado: true,
  });
}

/** Só o autor do comentário consegue: o de outra pessoa dá 404. */
export function excluirComentario(idComentario: string): Promise<void> {
  return requisicao<void>(`/comentarios/${idComentario}`, { method: 'DELETE', autenticado: true });
}
