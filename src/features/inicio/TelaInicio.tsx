import { useRouter } from 'expo-router';
import { useCallback, useMemo, type ReactNode } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/contexts/AuthContext';
import { Botao, criarEstilos, TemaProvider, temaEscuro, Texto, useTema } from '@/design-system';
import { RAIO_ALERTA_KM } from '@/features/mapa/constantes';
import { useProximidade } from '@/features/mapa/hooks';
import { useDadosDaTela } from '@/hooks/use-dados-da-tela';
import type { Localizacao, TerrenoOutput } from '@/types/api';

import Historico from './componentes/Historico';
import TopoInicio from './componentes/TopoInicio';
import VisaoGeral from './componentes/VisaoGeral';
import { fonteInicio } from './fonte';
import { dataPorExtenso, resumirInicio, type ItemHistorico } from './resumo';

const SEM_TERRENOS: TerrenoOutput[] = [];

// Zoom (graus de latitude) ao abrir o mapa a partir da Início.
const ZOOM_DO_PONTO = 0.08;
// Conta anônima aparece no mapa no centro do município, não no ponto exato:
// afasta o bastante para o marcador dela entrar na tela.
const ZOOM_DO_PONTO_ANONIMO = 0.25;
// Mostra o raio de alerta inteiro (mesma conta da TelaMapa).
const ZOOM_DA_REGIAO = (RAIO_ALERTA_KM * 2.4) / 111;

const useEstilos = criarEstilos((t) => ({
  tela: { flex: 1, backgroundColor: t.cores.fundo },
  rolagem: { flexGrow: 1 },
  painel: {
    flexGrow: 1,
    marginTop: -t.espaco.xxxl,
    paddingTop: t.espaco.xxxl,
    paddingBottom: t.espaco.xxl,
    gap: t.espaco.xxxl - 4,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    backgroundColor: t.cores.fundo,
  },
  estado: { alignItems: 'center', gap: t.espaco.md, padding: t.espaco.xxl },
}));

/**
 * Tela Início: a primeira depois do login. O topo é claro (tema padrão) e o
 * resto é escuro (temaEscuro); as duas partes só usam o design system.
 */
export default function TelaInicio() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { usuario } = useAuth();

  const { dados, erro, carregando, atualizando, atualizar, tentarDeNovo } = useDadosDaTela(fonteInicio.buscar);
  const terrenos = dados?.terrenos ?? SEM_TERRENOS;
  const resumo = useMemo(() => (dados ? resumirInicio(dados.registros, dados.terrenos) : null), [dados]);
  const proximidade = useProximidade(terrenos)?.find((p) => p.total > 0) ?? null;

  const subtitulo = [dataPorExtenso(), resumo?.campos.municipio].filter(Boolean).join(' · ');
  const inicial = (usuario?.nome.trim().charAt(0) ?? '?').toUpperCase();

  // --- Navegação --------------------------------------------------------------------

  const abrirMapa = useCallback(
    (ponto: Localizacao, zoom: number) =>
      router.navigate({
        pathname: '/mapa',
        // `foco` muda a cada toque: pedir o mesmo ponto de novo também recentraliza.
        params: { lat: ponto.latitude, lng: ponto.longitude, zoom, foco: Date.now() },
      }),
    [router],
  );

  const analisar = useCallback(() => router.push('/diagnostico/escolher'), [router]);
  const abrirPerfil = useCallback(() => router.navigate('/perfil'), [router]);
  const cadastrarTerreno = useCallback(() => router.push('/terreno/novo'), [router]);
  const verDiagnostico = useCallback(
    (id: string) => router.push({ pathname: '/registro/[id]', params: { id } }),
    [router],
  );
  const verNoMapa = useCallback(
    (item: ItemHistorico) =>
      abrirMapa(item.localizacao, usuario?.modo_anonimo ? ZOOM_DO_PONTO_ANONIMO : ZOOM_DO_PONTO),
    [abrirMapa, usuario?.modo_anonimo],
  );
  const verRegiao = useCallback((terreno: TerrenoOutput) => abrirMapa(terreno.localizacao, ZOOM_DA_REGIAO), [abrirMapa]);

  return (
    <TemaProvider tema={temaEscuro}>
      <FundoEscuro atualizando={atualizando} onAtualizar={atualizar}>
        <TemaProvider>
          <TopoInicio
            margemTopo={insets.top}
            inicial={inicial}
            subtitulo={subtitulo}
            onAnalisar={analisar}
            onPerfil={abrirPerfil}
          />
        </TemaProvider>

        <Painel>
          {resumo ? (
            <>
              <VisaoGeral
                campos={resumo.campos}
                estatisticas={resumo.estatisticas}
                proximidade={proximidade}
                onCadastrarTerreno={cadastrarTerreno}
                onVerRegiao={verRegiao}
              />
              <Historico itens={resumo.historico} onVerDiagnostico={verDiagnostico} onVerNoMapa={verNoMapa} />
            </>
          ) : (
            <EstadoCarga carregando={carregando} erro={erro} onTentarDeNovo={tentarDeNovo} />
          )}
        </Painel>
      </FundoEscuro>
    </TemaProvider>
  );
}

// Os pedaços abaixo ficam dentro do temaEscuro: os estilos deles leem o tema
// do contexto, por isso não podem ser criados no componente da tela.

function FundoEscuro({
  atualizando,
  onAtualizar,
  children,
}: {
  atualizando: boolean;
  onAtualizar: () => void;
  children: ReactNode;
}) {
  const tema = useTema();
  const estilos = useEstilos();
  return (
    <View style={estilos.tela}>
      <ScrollView
        contentContainerStyle={estilos.rolagem}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={onAtualizar}
            colors={[tema.cores.textoSobrePrimaria]}
            progressBackgroundColor={tema.cores.primaria}
          />
        }
      >
        {children}
      </ScrollView>
    </View>
  );
}

function Painel({ children }: { children: ReactNode }) {
  const estilos = useEstilos();
  return <View style={estilos.painel}>{children}</View>;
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
