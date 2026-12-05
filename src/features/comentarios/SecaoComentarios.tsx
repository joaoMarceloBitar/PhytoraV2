import { SendHorizontal } from 'lucide-react-native';
import { memo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Botao, CampoTexto, Cartao, criarEstilos, Texto, useTema } from '@/design-system';
import { TAMANHO_MAXIMO_COMENTARIO } from '@/services/comentarios';

import ItemComentario from './ItemComentario';
import type { EstadoComentarios } from './useComentarios';

const useEstilos = criarEstilos((t) => ({
  secao: { gap: t.espaco.xs },
  titulo: { flexDirection: 'row', alignItems: 'baseline', gap: t.espaco.xs + 2 },
  separador: { height: 1, backgroundColor: t.cores.borda },
  carregando: { paddingVertical: t.espaco.lg, alignItems: 'center' },
  campo: {
    gap: t.espaco.xs,
    paddingHorizontal: t.espaco.xl,
    paddingTop: t.espaco.sm,
    paddingBottom: t.espaco.sm,
    borderTopWidth: 1,
    borderTopColor: t.cores.borda,
    backgroundColor: t.cores.superficie,
  },
  enviar: {
    width: t.alvoToque,
    height: t.alvoToque,
    borderRadius: t.raio.pilula,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.cores.primaria,
  },
  enviarInativo: { backgroundColor: t.cores.borda },
}));

// --- A conversa (rola junto com o detalhe) ---------------------------------------

type ListaComentariosProps = Pick<EstadoComentarios, 'comentarios' | 'erroCarga' | 'excluindo' | 'excluir' | 'recarregar'>;

/** Cabeçalho "Comentários · N", estado vazio e a conversa em ordem cronológica. */
export const ListaComentarios = memo(function ListaComentarios({
  comentarios,
  erroCarga,
  excluindo,
  excluir,
  recarregar,
}: ListaComentariosProps) {
  const estilos = useEstilos();
  const tema = useTema();

  let corpo;
  if (comentarios === null && erroCarga) {
    corpo = (
      <View style={{ gap: tema.espaco.xs }}>
        <Texto variante="rotulo" cor="erro">
          {erroCarga}
        </Texto>
        <Botao titulo="Tentar de novo" variante="texto" tamanho="compacto" onPress={() => void recarregar()} />
      </View>
    );
  } else if (comentarios === null) {
    corpo = (
      <View style={estilos.carregando}>
        <ActivityIndicator size="small" color={tema.cores.textoSecundario} />
      </View>
    );
  } else if (comentarios.length === 0) {
    corpo = (
      <Cartao variante="suave">
        <Texto variante="corpo" cor="secundario">
          Ninguém comentou ainda. Viu algo parecido por perto? Confirme, corrija ou avise os vizinhos.
        </Texto>
      </Cartao>
    );
  } else {
    corpo = comentarios.map((c, i) => (
      <View key={c.id_comentario}>
        {i > 0 ? <View style={estilos.separador} /> : null}
        <ItemComentario comentario={c} excluindo={excluindo === c.id_comentario} onExcluir={excluir} />
      </View>
    ));
  }

  return (
    <View style={estilos.secao}>
      <View style={estilos.titulo}>
        <Texto variante="destaque">Comentários</Texto>
        {comentarios ? (
          <Texto variante="rotulo" cor="secundario">
            · {comentarios.length === 0 ? 'nenhum ainda' : comentarios.length}
          </Texto>
        ) : null}
      </View>
      {corpo}
    </View>
  );
});

// --- O campo de escrever (fixo no pé do detalhe) ---------------------------------

type CampoComentarioProps = Pick<EstadoComentarios, 'enviando' | 'erroAcao' | 'enviar'> & {
  /** O campo ganhou foco: a tela abre a folha inteira para caber o teclado. */
  onFocar?: () => void;
};

/**
 * Campo com contador e botão de enviar. O texto só some depois que a API
 * aceita: sem rede, ele continua no campo para tentar de novo.
 */
export const CampoComentario = memo(function CampoComentario({ enviando, erroAcao, enviar, onFocar }: CampoComentarioProps) {
  const estilos = useEstilos();
  const tema = useTema();
  const [texto, setTexto] = useState('');
  const podeEnviar = texto.trim().length > 0 && !enviando;

  const tocarEnviar = async () => {
    if (!podeEnviar) return;
    if (await enviar(texto.trim())) setTexto('');
  };

  return (
    <View style={estilos.campo}>
      {erroAcao ? (
        <Texto variante="legenda" cor="erro">
          {erroAcao}
        </Texto>
      ) : null}
      <CampoTexto
        valor={texto}
        onMudar={setTexto}
        placeholder="Escreva um comentário…"
        limite={TAMANHO_MAXIMO_COMENTARIO}
        legenda="seu nome não aparece"
        onFocus={onFocar}
        accessibilityLabel="Comentário"
        acessorio={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Enviar comentário"
            accessibilityState={{ disabled: !podeEnviar, busy: enviando }}
            disabled={!podeEnviar}
            onPress={() => void tocarEnviar()}
            style={({ pressed }) => [estilos.enviar, !podeEnviar && estilos.enviarInativo, pressed && { opacity: 0.85 }]}
          >
            {enviando ? (
              <ActivityIndicator size="small" color={tema.cores.textoSobrePrimaria} />
            ) : (
              <SendHorizontal size={20} color={podeEnviar ? tema.cores.textoSobrePrimaria : tema.cores.textoSecundario} />
            )}
          </Pressable>
        }
      />
    </View>
  );
});
