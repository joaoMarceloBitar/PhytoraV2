import { Trash2 } from 'lucide-react-native';
import { memo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { criarEstilos, Selo, Texto, useTema } from '@/design-system';
import type { ComentarioOutput } from '@/types/api';
import { formatarMomento } from '@/utils/formatar';

const useEstilos = criarEstilos((t) => ({
  item: { gap: t.espaco.xs, paddingVertical: t.espaco.sm },
  topo: { flexDirection: 'row', alignItems: 'center', gap: t.espaco.sm, minHeight: t.alvoToque },
  autor: { flexDirection: 'row', alignItems: 'center', gap: t.espaco.xs + 2, flex: 1, flexWrap: 'wrap' },
  lixeira: { width: t.alvoToque, height: t.alvoToque, alignItems: 'center', justifyContent: 'center', marginRight: -t.espaco.md },
  confirmar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.espaco.sm,
    marginTop: t.espaco.xs,
    paddingLeft: t.espaco.md,
    borderRadius: t.raio.md,
    backgroundColor: t.tom.perigo.fundo,
  },
  acao: { minHeight: t.alvoToque, paddingHorizontal: t.espaco.md, justifyContent: 'center' },
}));

const ROTULO_DO_PAPEL = { autor_registro: 'Autor do registro', produtor: 'Produtor' } as const;

type ItemComentarioProps = {
  comentario: ComentarioOutput;
  /** Exclusão deste comentário em andamento. */
  excluindo: boolean;
  onExcluir: (idComentario: string) => void;
};

/**
 * Um comentário: o papel de quem escreveu (nunca o nome), quando, o texto e,
 * se for do próprio usuário, a lixeira com confirmação na própria linha.
 */
export default memo(function ItemComentario({ comentario, excluindo, onExcluir }: ItemComentarioProps) {
  const estilos = useEstilos();
  const tema = useTema();
  const [confirmando, setConfirmando] = useState(false);
  const papel = ROTULO_DO_PAPEL[comentario.papel];

  return (
    <View style={estilos.item}>
      <View style={estilos.topo}>
        <View style={estilos.autor}>
          <Selo
            rotulo={comentario.meu ? `Você · ${papel}` : papel}
            tom={comentario.papel === 'autor_registro' ? 'realce' : 'neutro'}
            pilula
          />
          <Texto variante="legenda" cor="secundario">
            {formatarMomento(comentario.criado_em)}
          </Texto>
        </View>
        {comentario.meu && !confirmando ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Excluir seu comentário"
            onPress={() => setConfirmando(true)}
            disabled={excluindo}
            style={({ pressed }) => [estilos.lixeira, pressed && { opacity: 0.6 }]}
          >
            {excluindo ? (
              <ActivityIndicator size="small" color={tema.cores.textoSecundario} />
            ) : (
              <Trash2 size={18} color={tema.cores.textoSecundario} />
            )}
          </Pressable>
        ) : null}
      </View>

      <Texto variante="corpo">{comentario.texto}</Texto>

      {confirmando ? (
        <View style={estilos.confirmar}>
          <Texto variante="rotulo" corPersonalizada={tema.tom.perigo.texto} style={{ flex: 1 }}>
            Excluir este comentário?
          </Texto>
          <Pressable accessibilityRole="button" onPress={() => setConfirmando(false)} style={estilos.acao}>
            <Texto variante="corpoForte" cor="secundario">
              Cancelar
            </Texto>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setConfirmando(false);
              onExcluir(comentario.id_comentario);
            }}
            style={estilos.acao}
          >
            <Texto variante="corpoForte" cor="erro">
              Excluir
            </Texto>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
});
