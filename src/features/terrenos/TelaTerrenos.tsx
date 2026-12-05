import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useCallback, useMemo, type ReactElement } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, criarEstilos, TemaProvider, temaEscuro, Texto, useTema } from '@/design-system';
import { useProximidade } from '@/features/mapa/hooks';
import { useDadosDaTela } from '@/hooks/use-dados-da-tela';
import type { TerrenoOutput } from '@/types/api';

import CartaoTerreno from './componentes/CartaoTerreno';
import TopoTerrenos from './componentes/TopoTerrenos';
import { fonteTerrenos } from './fonte';
import { resumirTerrenos, type ResumoTerreno } from './resumo';

const SEM_TERRENOS: TerrenoOutput[] = [];
const SEM_RESUMOS: ResumoTerreno[] = [];

const useEstilos = criarEstilos((t) => ({
  tela: { flex: 1, backgroundColor: t.cores.fundo },
  lista: { flexGrow: 1, paddingBottom: t.espaco.xxl },
  painel: {
    marginTop: -t.espaco.xxxl,
    paddingTop: t.espaco.xxxl - 2,
    paddingHorizontal: t.espaco.xl,
    paddingBottom: t.espaco.md + 2,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    backgroundColor: t.cores.fundo,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  item: { paddingHorizontal: t.espaco.xl },
  separador: { height: t.espaco.md + 2 },
  outro: {
    marginTop: t.espaco.md + 2,
    marginHorizontal: t.espaco.xl,
    minHeight: 64,
    borderRadius: t.raio.xl + 4,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: t.cores.realceSuave,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.espaco.sm,
  },
  pressionado: { opacity: 0.85 },
  estado: { alignItems: 'center', gap: t.espaco.md, padding: t.espaco.xxl },
  vazio: {
    marginHorizontal: t.espaco.xl,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: t.cores.realceSuave,
    borderRadius: t.raio.xl + 4,
    padding: t.espaco.xxl,
    gap: t.espaco.sm,
    alignItems: 'center',
  },
}));

/**
 * Aba Terrenos: o topo é claro (tema padrão) e a lista é escura (temaEscuro),
 * como na Início. Cada cartão mostra a saúde do terreno; tocar abre o detalhe.
 */
export default function TelaTerrenos() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const { dados, erro, carregando, atualizando, atualizar, tentarDeNovo } = useDadosDaTela(fonteTerrenos.buscar);
  const terrenos = dados?.terrenos ?? SEM_TERRENOS;
  const proximidades = useProximidade(terrenos);
  const resumo = useMemo(
    () => (dados ? resumirTerrenos(dados.terrenos, dados.registros, proximidades) : null),
    [dados, proximidades],
  );

  const novo = useCallback(() => router.push('/terreno/novo'), [router]);
  const abrir = useCallback((id: string) => router.push({ pathname: '/terreno/[id]', params: { id } }), [router]);

  const temTerrenos = (resumo?.terrenos.length ?? 0) > 0;

  return (
    <TemaProvider tema={temaEscuro}>
      <Lista
        itens={resumo?.terrenos ?? SEM_RESUMOS}
        atualizando={atualizando}
        onAtualizar={atualizar}
        onAbrir={abrir}
        cabecalho={
          <>
            <TemaProvider>
              <TopoTerrenos margemTopo={insets.top} totais={temTerrenos ? resumo!.totais : null} onNovo={novo} />
            </TemaProvider>
            <CabecalhoDaLista total={resumo?.terrenos.length ?? null} />
          </>
        }
        rodape={
          resumo ? (
            temTerrenos ? (
              <CadastrarOutro onPress={novo} />
            ) : (
              <SemTerrenos onCadastrar={novo} />
            )
          ) : (
            <EstadoCarga carregando={carregando} erro={erro} onTentarDeNovo={tentarDeNovo} />
          )
        }
      />
    </TemaProvider>
  );
}

// Os pedaços abaixo ficam dentro do temaEscuro: os estilos deles leem o tema
// do contexto, por isso não podem ser criados no componente da tela.

function Lista({
  itens,
  atualizando,
  onAtualizar,
  onAbrir,
  cabecalho,
  rodape,
}: {
  itens: ResumoTerreno[];
  atualizando: boolean;
  onAtualizar: () => void;
  onAbrir: (id: string) => void;
  cabecalho: ReactElement;
  rodape: ReactElement;
}) {
  const tema = useTema();
  const estilos = useEstilos();
  return (
    <View style={estilos.tela}>
      <FlatList
        data={itens}
        keyExtractor={(r) => r.terreno.id_terreno}
        contentContainerStyle={estilos.lista}
        ListHeaderComponent={cabecalho}
        ListFooterComponent={rodape}
        ItemSeparatorComponent={Separador}
        renderItem={({ item }) => (
          <View style={estilos.item}>
            <CartaoTerreno resumo={item} onAbrir={onAbrir} />
          </View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={onAtualizar}
            colors={[tema.cores.textoSobrePrimaria]}
            progressBackgroundColor={tema.cores.primaria}
          />
        }
      />
    </View>
  );
}

function Separador() {
  const estilos = useEstilos();
  return <View style={estilos.separador} />;
}

/** Começo da parte escura, que sobe por cima do topo claro. */
function CabecalhoDaLista({ total }: { total: number | null }) {
  const estilos = useEstilos();
  return (
    <View style={estilos.painel}>
      <Texto variante="titulo" accessibilityRole="header">
        {total === null ? 'Seus terrenos' : `${total} ${total === 1 ? 'terreno' : 'terrenos'}`}
      </Texto>
      {total !== null && total > 1 ? (
        <Texto variante="legenda" cor="secundario">
          o mais afetado primeiro
        </Texto>
      ) : null}
    </View>
  );
}

function CadastrarOutro({ onPress }: { onPress: () => void }) {
  const tema = useTema();
  const estilos = useEstilos();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [estilos.outro, pressed && estilos.pressionado]}
    >
      <Plus size={18} color={tema.cores.primaria} strokeWidth={2.5} />
      <Texto variante="rotulo" cor="primaria" style={{ fontWeight: tema.tipografia.peso.seminegrito }}>
        Cadastrar outro terreno
      </Texto>
    </Pressable>
  );
}

function SemTerrenos({ onCadastrar }: { onCadastrar: () => void }) {
  const estilos = useEstilos();
  return (
    <View style={estilos.vazio}>
      <Texto variante="destaque" alinhamento="center">
        Nenhum terreno ainda
      </Texto>
      <Texto variante="rotulo" cor="secundario" alinhamento="center">
        Cadastre onde você planta para acompanhar a saúde de cada terreno e saber quando aparece doença por perto.
      </Texto>
      <Botao titulo="Cadastrar terreno" tamanho="compacto" onPress={onCadastrar} />
    </View>
  );
}

function EstadoCarga({
  carregando,
  erro,
  onTentarDeNovo,
}: {
  carregando: boolean;
  erro: string | null;
  onTentarDeNovo: () => void;
}) {
  const tema = useTema();
  const estilos = useEstilos();
  return (
    <View style={estilos.estado}>
      {carregando ? (
        <ActivityIndicator color={tema.cores.primaria} />
      ) : (
        <>
          <Texto variante="rotulo" cor="secundario" alinhamento="center">
            {erro ?? 'Não foi possível carregar.'}
          </Texto>
          <Botao titulo="Tentar de novo" variante="secundario" tamanho="compacto" onPress={onTentarDeNovo} />
        </>
      )}
    </View>
  );
}
