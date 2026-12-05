import { useCallback, useEffect, useRef, useState } from 'react';

import { ErroApi } from '@/services/api';
import { comentar, excluirComentario, listarComentarios } from '@/services/comentarios';
import type { ComentarioOutput } from '@/types/api';
import { errosDoFormulario } from '@/utils/erros';

/** Uma mensagem só para a tela, de um erro geral ou do campo `texto`. */
function mensagemDoErro(erro: unknown): string {
  const { geral, campos } = errosDoFormulario(erro);
  return campos.texto ?? geral ?? 'Algo deu errado. Tente novamente.';
}

/**
 * A conversa de uma ocorrência. Carrega quando o detalhe abre e de novo
 * depois de cada envio, para trazer o que os outros escreveram nesse meio
 * tempo. Sem atualização em tempo real.
 *
 * `onTotalMudou` avisa a tela quando a quantidade muda, para o contador da
 * linha na lista bater com o detalhe ao voltar.
 */
export function useComentarios(idRegistro: string, onTotalMudou?: (idRegistro: string, total: number) => void) {
  const [comentarios, setComentarios] = useState<ComentarioOutput[] | null>(null);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [erroAcao, setErroAcao] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [excluindo, setExcluindo] = useState<string | null>(null);

  // Ocorrência atual: resposta que chega de uma ocorrência anterior é descartada.
  const atual = useRef(idRegistro);
  atual.current = idRegistro;
  const avisar = useRef(onTotalMudou);
  avisar.current = onTotalMudou;

  const carregar = useCallback(async () => {
    const pedido = idRegistro;
    try {
      const lista = await listarComentarios(pedido);
      if (atual.current !== pedido) return;
      setComentarios(lista);
      setErroCarga(null);
    } catch (e) {
      if (atual.current !== pedido) return;
      setErroCarga(mensagemDoErro(e));
    }
  }, [idRegistro]);

  useEffect(() => {
    setComentarios(null);
    setErroCarga(null);
    setErroAcao(null);
    void carregar();
  }, [carregar]);

  const total = comentarios?.length ?? null;
  useEffect(() => {
    if (total !== null) avisar.current?.(idRegistro, total);
  }, [idRegistro, total]);

  /** Devolve se deu certo, para o campo só se limpar depois de enviado. */
  const enviar = useCallback(
    async (texto: string): Promise<boolean> => {
      setEnviando(true);
      try {
        const novo = await comentar(idRegistro, texto);
        if (atual.current !== idRegistro) return true;
        setComentarios((lista) => [...(lista ?? []), novo]);
        setErroAcao(null);
        void carregar();
        return true;
      } catch (e) {
        if (atual.current === idRegistro) setErroAcao(mensagemDoErro(e));
        return false;
      } finally {
        setEnviando(false);
      }
    },
    [idRegistro, carregar],
  );

  const excluir = useCallback(async (idComentario: string) => {
    setExcluindo(idComentario);
    try {
      await excluirComentario(idComentario);
      setComentarios((lista) => lista?.filter((c) => c.id_comentario !== idComentario) ?? null);
      setErroAcao(null);
    } catch (e) {
      // 404: já não existe (outro aparelho apagou); some da tela do mesmo jeito.
      if (e instanceof ErroApi && e.status === 404) {
        setComentarios((lista) => lista?.filter((c) => c.id_comentario !== idComentario) ?? null);
      } else {
        setErroAcao(mensagemDoErro(e));
      }
    } finally {
      setExcluindo(null);
    }
  }, []);

  return { comentarios, erroCarga, erroAcao, enviando, excluindo, enviar, excluir, recarregar: carregar };
}

export type EstadoComentarios = ReturnType<typeof useComentarios>;
