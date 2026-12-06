import { ErroApi, ErroRede } from '@/services/api';

export type ErrosDoFormulario = {
  geral?: string;
  campos: Record<string, string>;
};

export function errosDoFormulario(erro: unknown): ErrosDoFormulario {
  if (erro instanceof ErroApi) {
    const campos: Record<string, string> = {};
    for (const detalhe of erro.detalhes ?? []) {
      campos[detalhe.campo] ??= detalhe.mensagem;
    }
    return { geral: erro.detalhes?.length ? undefined : erro.message, campos };
  }

  if (erro instanceof ErroRede) {
    return { geral: erro.message, campos: {} };
  }

  return { geral: 'Algo deu errado. Tente novamente.', campos: {} };
}
