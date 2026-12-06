import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { errosDoFormulario } from '@/utils/erros';

export function useDadosDaTela<T>(buscar: () => Promise<T>) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [atualizando, setAtualizando] = useState(false);

  const buscarRef = useRef(buscar);
  buscarRef.current = buscar;

  const carregar = useCallback(async () => {
    try {
      setDados(await buscarRef.current());
      setErro(null);
    } catch (e) {
      setErro(errosDoFormulario(e).geral ?? 'Não foi possível carregar.');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const atualizar = useCallback(async () => {
    setAtualizando(true);
    await carregar();
    setAtualizando(false);
  }, [carregar]);

  const tentarDeNovo = useCallback(() => {
    setErro(null);
    carregar();
  }, [carregar]);

  return {
    dados,
    erro: dados === null ? erro : null,
    carregando: dados === null && erro === null,
    atualizando,
    atualizar,
    tentarDeNovo,
  };
}
