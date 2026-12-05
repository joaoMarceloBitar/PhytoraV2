import { Image } from 'expo-image';
import { AlertTriangle, Check, ChevronLeft, Info, Leaf } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao, criarEstilos, TemaProvider, temaEscuro, Texto, useTema, type ParDeCores, type Tema } from '@/design-system';
import { formatarMomento, formatarNomeCultura } from '@/utils/formatar';

import AnelConfianca from './AnelConfianca';
import { CONTEUDO, DICAS_DE_FOTO, LIMIAR_CONFIANCA } from './conteudo';
import type { Previsao, Resultado } from './resultado';

export type AcaoResultado = { titulo: string; onPress: () => void };

type TelaResultadoProps = {
  resultado: Resultado;
  /** Foto da folha: a URL da API (salvo) ou o arquivo local (análise rápida). */
  fotoUri: string | null;
  terrenoNome: string | null;
  /** Conta em modo anônimo: o registro aparece no mapa pelo município. */
  modoAnonimo: boolean;
  /** Sem login: a análise rápida convida a entrar. */
  logado: boolean;
  onVoltar: () => void;
  principal: AcaoResultado;
  secundaria?: AcaoResultado;
};

const useEstilos = criarEstilos((t) => ({
  fundo: { flex: 1, backgroundColor: t.cores.fundo },
  topo: {
    backgroundColor: t.cores.fundoMarca,
    paddingHorizontal: t.espaco.xl,
    paddingBottom: t.espaco.xxl + t.espaco.xs,
    gap: t.espaco.xl,
    borderBottomLeftRadius: t.raio.xl + 8,
    borderBottomRightRadius: t.raio.xl + 8,
  },
  barra: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  voltar: { width: t.alvoToque, height: t.alvoToque, marginLeft: -t.espaco.md, alignItems: 'center', justifyContent: 'center' },
  veredito: { flexDirection: 'row', alignItems: 'center', gap: t.espaco.lg },
  foto: { width: 116, height: 140, borderRadius: t.raio.xl - 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  textoVeredito: { flex: 1, gap: t.espaco.sm },
  selo: { alignSelf: 'flex-start', borderRadius: t.raio.pilula, paddingHorizontal: t.espaco.md - 2, paddingVertical: t.espaco.xxs + 1 },
  aviso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.espaco.md - 2,
    backgroundColor: t.cores.superficie,
    borderRadius: t.raio.lg,
    paddingHorizontal: t.espaco.md + 2,
    paddingVertical: t.espaco.md,
  },
  painel: { padding: t.espaco.xl, gap: t.espaco.md + 2 },
  cartao: { backgroundColor: t.cores.superficie, borderRadius: t.raio.xl, padding: t.espaco.lg + 2, gap: t.espaco.md },
  cartaoFundo: { backgroundColor: t.cores.superficieSuave },
  linhaAnel: { flexDirection: 'row', alignItems: 'center', gap: t.espaco.lg + 2 },
  textoAnel: { flex: 1, gap: t.espaco.xs },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: t.espaco.md - 2 },
  ponto: { width: 7, height: 7, borderRadius: 4, marginTop: 8 },
  passo: { flexDirection: 'row', alignItems: 'center', gap: t.espaco.md },
  numero: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: t.cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previsao: { flexDirection: 'row', alignItems: 'center', gap: t.espaco.md - 2 },
  trilho: { flex: 1, height: 6, borderRadius: 3, backgroundColor: t.cores.borda, overflow: 'hidden' },
  acoes: { gap: t.espaco.sm, marginTop: t.espaco.sm },
}));

/** Cor do selo e do anel de cada categoria, no tema em que é desenhado. */
function coresDaCategoria(tema: Tema, categoria: Resultado['categoria']): ParDeCores {
  if (categoria === 'inconclusivo') return tema.tom.aviso;
  if (categoria === 'saudavel') return tema.tom.sucesso;
  const { suave, cor } = tema.doenca[categoria];
  return { fundo: suave, texto: cor };
}

/**
 * Resultado de um diagnóstico, salvo ou de análise rápida. O topo é claro
 * (foto, veredito e se foi salvo) e o resto é escuro (temaEscuro), como a
 * tela Início; tudo pelo design system.
 */
export default function TelaResultado(props: TelaResultadoProps) {
  return (
    <TemaProvider tema={temaEscuro}>
      <Fundo>
        <TemaProvider>
          <Topo {...props} />
        </TemaProvider>
        <Painel {...props} />
      </Fundo>
    </TemaProvider>
  );
}

// Os pedaços abaixo leem o tema do contexto (claro no topo, escuro no painel),
// por isso cada um chama o próprio useEstilos.

function Fundo({ children }: { children: ReactNode }) {
  const estilos = useEstilos();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={estilos.fundo} contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
      {children}
    </ScrollView>
  );
}

function Topo({ resultado, fotoUri, terrenoNome, modoAnonimo, logado, onVoltar }: TelaResultadoProps) {
  const tema = useTema();
  const estilos = useEstilos();
  const insets = useSafeAreaInsets();
  const { categoria, salvo } = resultado;
  const par = coresDaCategoria(tema, categoria);

  const titulo = categoria === 'inconclusivo' ? 'Inconclusivo' : resultado.nome;
  const selo = categoria === 'inconclusivo' ? 'Confiança baixa' : CONTEUDO[categoria].tipo;
  const meta = salvo
    ? [[terrenoNome, formatarNomeCultura(salvo.cultura)].filter(Boolean).join(' · '), formatarMomento(salvo.data)]
    : ['Análise rápida', 'não salva'];

  let icone = <Info size={18} color={tema.cores.textoSecundario} />;
  let destaque = 'Análise rápida.';
  let explicacao = logado
    ? ' Não foi salva: para salvar, diagnostique pelo terreno.'
    : ' Não foi salva. Entre na sua conta para guardar o histórico e ajudar o mapa da região.';
  if (salvo && categoria === 'inconclusivo') {
    icone = <AlertTriangle size={18} color={tema.tom.aviso.texto} />;
    destaque = 'Salvo como inconclusivo.';
    explicacao = ' Fica no seu histórico, mas não vai para o mapa nem para os alertas.';
  } else if (salvo) {
    icone = <Check size={18} color={tema.tom.sucesso.texto} strokeWidth={2.5} />;
    destaque = 'Salvo';
    explicacao = ` e visível no mapa da região, ${modoAnonimo ? 'pelo município' : 'pelo ponto exato'}.`;
  }

  return (
    <View style={[estilos.topo, { paddingTop: insets.top + tema.espaco.sm }]}>
      <View style={estilos.barra}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={onVoltar} style={estilos.voltar}>
          <ChevronLeft size={24} color={tema.cores.texto} />
        </Pressable>
        <Texto variante="sobretitulo" cor="secundario">
          Resultado da análise
        </Texto>
        <View style={{ width: tema.alvoToque }} />
      </View>

      <View style={estilos.veredito}>
        <View style={[estilos.foto, { backgroundColor: par.fundo }]}>
          <Leaf size={36} color={par.texto} />
          {fotoUri ? (
            <Image
              source={{ uri: fotoUri }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={120}
              accessibilityLabel="Foto da folha analisada"
            />
          ) : null}
        </View>
        <View style={estilos.textoVeredito}>
          <View style={[estilos.selo, { backgroundColor: par.fundo }]}>
            <Texto variante="legenda" corPersonalizada={par.texto} style={{ fontWeight: tema.tipografia.peso.seminegrito }}>
              {selo}
            </Texto>
          </View>
          <Texto variante="display" accessibilityRole="header">
            {titulo}
          </Texto>
          <Texto variante="rotulo" cor="secundario">
            {meta.filter(Boolean).join('\n')}
          </Texto>
        </View>
      </View>

      <View style={estilos.aviso}>
        <View style={{ marginTop: 1 }}>{icone}</View>
        <Texto variante="rotulo" style={{ flex: 1 }}>
          <Texto variante="rotulo" style={{ fontWeight: tema.tipografia.peso.seminegrito }}>
            {destaque}
          </Texto>
          {explicacao}
        </Texto>
      </View>
    </View>
  );
}

function Painel({ resultado, principal, secundaria }: TelaResultadoProps) {
  const tema = useTema();
  const estilos = useEstilos();
  const { categoria, confianca, previsoes, salvo } = resultado;
  const inconclusivo = categoria === 'inconclusivo';
  const percentualLimite = Math.round(LIMIAR_CONFIANCA * 100);

  const rotuloConfianca = confianca >= 0.8 ? 'Confiança alta' : confianca >= LIMIAR_CONFIANCA ? 'Confiança moderada' : 'Confiança baixa';
  const explicacaoConfianca = inconclusivo
    ? `Abaixo do limite de ${percentualLimite}%: o modelo não tem certeza. O mais provável é ${resultado.nome.toLowerCase()}.`
    : salvo
      ? `Acima do limite de ${percentualLimite}% que põe o registro no mapa.`
      : `Acima do limite de ${percentualLimite}% que o app usa para pôr um registro no mapa.`;

  const conteudo = inconclusivo ? null : CONTEUDO[categoria];
  const corDosPontos = inconclusivo ? tema.cores.primaria : tema.doenca[categoria].cor;

  return (
    <View style={estilos.painel}>
      <View style={[estilos.cartao, estilos.linhaAnel]}>
        <AnelConfianca confianca={confianca} cor={inconclusivo ? tema.tom.aviso.texto : tema.cores.primaria} />
        <View style={estilos.textoAnel}>
          <Texto variante="destaque">{rotuloConfianca}</Texto>
          <Texto variante="rotulo" cor="secundario">
            {explicacaoConfianca}
          </Texto>
        </View>
      </View>

      {conteudo ? (
        <>
          <View style={estilos.cartao}>
            <Texto variante="sobretitulo" cor="primaria">
              {conteudo.tituloLista}
            </Texto>
            <Texto variante="corpo" cor="secundario">
              {conteudo.resumo}
            </Texto>
            {conteudo.itens.map((item) => (
              <View key={item} style={estilos.item}>
                <View style={[estilos.ponto, { backgroundColor: corDosPontos }]} />
                <Texto variante="corpo" style={{ flex: 1 }}>
                  {item}
                </Texto>
              </View>
            ))}
          </View>
          <Passos titulo={conteudo.tituloPassos} passos={conteudo.passos} />
          {previsoes.length > 1 ? <Previsoes titulo="O modelo também considerou" previsoes={previsoes.slice(1)} /> : null}
        </>
      ) : (
        <>
          <Passos titulo="Como tirar uma foto melhor" passos={DICAS_DE_FOTO} />
          <Previsoes titulo="O que o modelo achou mais provável" previsoes={previsoes} />
        </>
      )}

      <Texto variante="legenda" cor="secundario" style={{ paddingHorizontal: tema.espaco.xs }}>
        Diagnóstico por foto é uma triagem. Confirme com um agrônomo antes de aplicar defensivo.
      </Texto>

      <View style={estilos.acoes}>
        <Botao titulo={principal.titulo} onPress={principal.onPress} />
        {secundaria ? <Botao titulo={secundaria.titulo} variante="secundario" onPress={secundaria.onPress} /> : null}
      </View>
    </View>
  );
}

function Passos({ titulo, passos }: { titulo: string; passos: string[] }) {
  const estilos = useEstilos();
  const tema = useTema();
  return (
    <View style={estilos.cartao}>
      <Texto variante="sobretitulo" cor="primaria">
        {titulo}
      </Texto>
      {passos.map((passo, i) => (
        <View key={passo} style={estilos.passo}>
          <View style={estilos.numero}>
            <Texto variante="rotulo" cor="primaria" style={{ fontWeight: tema.tipografia.peso.seminegrito }}>
              {i + 1}
            </Texto>
          </View>
          <Texto variante="corpo" style={{ flex: 1 }}>
            {passo}
          </Texto>
        </View>
      ))}
    </View>
  );
}

function Previsoes({ titulo, previsoes }: { titulo: string; previsoes: Previsao[] }) {
  const estilos = useEstilos();
  const tema = useTema();
  const cor = (classe: string) =>
    classe in tema.doenca ? tema.doenca[classe as keyof Tema['doenca']].cor : tema.cores.textoSecundario;
  return (
    <View style={[estilos.cartao, estilos.cartaoFundo]}>
      <Texto variante="sobretitulo" cor="secundario">
        {titulo}
      </Texto>
      {previsoes.map((p) => (
        <View key={p.classe} style={estilos.previsao} accessible accessibilityLabel={`${p.nome}: ${formatarPercentual(p.confianca)}`}>
          <Texto variante="rotulo" style={{ width: 112 }} numberOfLines={1}>
            {p.nome}
          </Texto>
          <View style={estilos.trilho}>
            <View style={{ width: `${Math.max(1, p.confianca * 100)}%`, height: 6, borderRadius: 3, backgroundColor: cor(p.classe) }} />
          </View>
          <Texto variante="rotulo" style={{ width: 52, textAlign: 'right', fontWeight: tema.tipografia.peso.seminegrito }}>
            {formatarPercentual(p.confianca)}
          </Texto>
        </View>
      ))}
    </View>
  );
}

/** 0.098 → "9,8%" */
const formatarPercentual = (valor: number) => `${(valor * 100).toFixed(1).replace('.', ',')}%`;
