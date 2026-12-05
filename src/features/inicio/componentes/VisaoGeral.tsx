import { TriangleAlert } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Botao, Cartao, criarEstilos, Texto, useTema } from '@/design-system';
import type { ProximidadeDoTerreno } from '@/features/mapa/geografia';
import { DIAS_ALERTA } from '@/features/mapa/constantes';
import type { TerrenoOutput } from '@/types/api';

import { DIAS_DO_RESUMO, type Campos, type Estatisticas } from '../resumo';

type VisaoGeralProps = {
  campos: Campos;
  estatisticas: Estatisticas;
  /** O terreno com mais doença por perto, como no cartão do mapa. */
  proximidade: ProximidadeDoTerreno | null;
  onCadastrarTerreno: () => void;
  onVerRegiao: (terreno: TerrenoOutput) => void;
};

const LARGURA_CARTAO = 138;
const ALTURA_GRAFICO = 96;

const useEstilos = criarEstilos((t) => ({
  secao: { gap: t.espaco.md },
  titulo: {
    paddingHorizontal: t.espaco.xl,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  cartoes: { paddingHorizontal: t.espaco.xl, gap: t.espaco.md },
  cartao: { width: LARGURA_CARTAO, borderRadius: t.raio.xl + 4, padding: t.espaco.lg, gap: t.espaco.xxs },
  realce: { backgroundColor: t.cores.realce },
  escuro: { backgroundColor: t.cores.superficieSuave },
  claro: { backgroundColor: t.cores.fundoMarca },
  numero: { marginTop: t.espaco.sm },
  bloco: { marginHorizontal: t.espaco.xl },
  grafico: { borderRadius: t.raio.xl + 4, gap: t.espaco.md },
  graficoTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  legenda: { flexDirection: 'row', gap: t.espaco.md },
  itemLegenda: { flexDirection: 'row', alignItems: 'center', gap: t.espaco.xs },
  marca: { width: 9, height: 9, borderRadius: 3 },
  barras: {
    height: ALTURA_GRAFICO,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: t.espaco.md,
    paddingHorizontal: t.espaco.xs,
    borderBottomWidth: 1,
    borderBottomColor: t.cores.borda,
  },
  coluna: { flex: 1, gap: 3, justifyContent: 'flex-end' },
  parteDoenca: { borderTopLeftRadius: t.raio.sm, borderTopRightRadius: t.raio.sm, borderRadius: 2 },
  parte: { borderRadius: 2 },
  rotulos: { flexDirection: 'row', gap: t.espaco.md, paddingHorizontal: t.espaco.xs },
  rotulo: { flex: 1 },
  alerta: {
    marginHorizontal: t.espaco.xl,
    borderRadius: t.raio.xl,
    padding: t.espaco.lg,
    flexDirection: 'row',
    gap: t.espaco.md,
    backgroundColor: t.tom.aviso.fundo,
  },
  alertaTexto: { flex: 1, gap: t.espaco.xs },
  pressionado: { opacity: 0.85 },
  vazio: { marginHorizontal: t.espaco.xl, borderRadius: t.raio.xl + 4, padding: t.espaco.xl, gap: t.espaco.md, alignItems: 'flex-start' },
}));

function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`;
}

/** Números dos campos do usuário: saúde das análises, área, semanas e região. */
function VisaoGeral({ campos, estatisticas: e, proximidade, onCadastrarTerreno, onVerRegiao }: VisaoGeralProps) {
  const tema = useTema();
  const estilos = useEstilos();

  const cabecalho = (
    <View style={estilos.titulo}>
      <Texto variante="titulo" accessibilityRole="header">
        {'Visão geral\ndos campos'}
      </Texto>
      <Texto variante="legenda" cor="secundario">
        últimos {DIAS_DO_RESUMO} dias
      </Texto>
    </View>
  );

  if (campos.terrenos === 0) {
    return (
      <View style={estilos.secao}>
        {cabecalho}
        <Cartao style={estilos.vazio}>
          <Texto variante="destaque">Seus números aparecem aqui</Texto>
          <Texto variante="rotulo" cor="secundario">
            Cadastre um terreno e faça a primeira análise para acompanhar a saúde da lavoura.
          </Texto>
          <Botao titulo="Cadastrar terreno" tamanho="compacto" onPress={onCadastrarTerreno} />
        </Cartao>
      </View>
    );
  }

  const maiorSemana = Math.max(1, ...e.semanas.map((s) => s.saudaveis + s.comDoenca));
  const algumaSemana = e.semanas.some((s) => s.saudaveis + s.comDoenca > 0);
  const altura = (n: number) => (n === 0 ? 0 : Math.max(6, Math.round((n / maiorSemana) * (ALTURA_GRAFICO - 8))));
  const regiao = proximidade?.porDoenca[0] ?? null;

  return (
    <View style={estilos.secao}>
      {cabecalho}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.cartoes}>
        <View style={[estilos.cartao, estilos.realce]}>
          <Texto variante="corpoForte" cor="sobreRealce">Saudáveis</Texto>
          <Texto variante="legenda" cor="sobreRealce">
            {e.total > 0 ? `${e.saudaveis} de ${plural(e.total, 'análise', 'análises')}` : 'nenhuma análise'}
          </Texto>
          <Texto variante="numero" cor="sobreRealce" style={estilos.numero}>
            {e.percentualSaudavel === null ? '—' : `${e.percentualSaudavel}%`}
          </Texto>
        </View>
        <View style={[estilos.cartao, estilos.escuro]}>
          <Texto variante="corpoForte">Com doença</Texto>
          <Texto variante="legenda" cor="secundario">
            {e.doencasDiferentes === 0
              ? 'nenhuma doença'
              : plural(e.doencasDiferentes, 'doença', 'doenças diferentes')}
          </Texto>
          <Texto variante="numero" corPersonalizada={tema.tom.aviso.texto} style={estilos.numero}>
            {e.comDoenca}
          </Texto>
        </View>
        <View style={[estilos.cartao, estilos.claro]}>
          <Texto variante="corpoForte" cor="sobreRealce">Área (ha)</Texto>
          <Texto variante="legenda" cor="sobreRealce">
            {plural(campos.terrenos, 'terreno', 'terrenos')}
          </Texto>
          <Texto variante="numero" cor="sobreRealce" style={estilos.numero}>
            {campos.areaHa === null ? '—' : String(campos.areaHa).replace('.', ',')}
          </Texto>
        </View>
      </ScrollView>

      {e.inconclusivas > 0 ? (
        <Texto variante="legenda" cor="secundario" style={estilos.bloco}>
          {plural(e.inconclusivas, 'análise inconclusiva ficou', 'análises inconclusivas ficaram')} fora das contas
          (foto com pouca nitidez ou confiança baixa).
        </Texto>
      ) : null}

      <Cartao style={[estilos.bloco, estilos.grafico]}>
        <View style={estilos.graficoTopo}>
          <Texto variante="corpoForte">Análises por semana</Texto>
          <View style={estilos.legenda}>
            <View style={estilos.itemLegenda}>
              <View style={[estilos.marca, { backgroundColor: tema.doenca.saudavel.cor }]} />
              <Texto variante="legenda" cor="secundario">saudável</Texto>
            </View>
            <View style={estilos.itemLegenda}>
              <View style={[estilos.marca, { backgroundColor: tema.tom.aviso.texto }]} />
              <Texto variante="legenda" cor="secundario">doença</Texto>
            </View>
          </View>
        </View>
        {algumaSemana ? (
          <>
            <View
              style={estilos.barras}
              accessible
              accessibilityLabel={`Análises por semana: ${e.semanas
                .map((s) => `semana de ${s.rotulo}, ${s.saudaveis} saudáveis e ${s.comDoenca} com doença`)
                .join('; ')}`}
            >
              {e.semanas.map((s) => (
                <View key={s.rotulo} style={estilos.coluna}>
                  {s.comDoenca > 0 ? (
                    <View style={[estilos.parteDoenca, { height: altura(s.comDoenca), backgroundColor: tema.tom.aviso.texto }]} />
                  ) : null}
                  {s.saudaveis > 0 ? (
                    <View style={[estilos.parte, { height: altura(s.saudaveis), backgroundColor: tema.doenca.saudavel.cor }]} />
                  ) : null}
                </View>
              ))}
            </View>
            <View style={estilos.rotulos}>
              {e.semanas.map((s) => (
                <Texto key={s.rotulo} variante="legenda" cor="secundario" alinhamento="center" style={estilos.rotulo}>
                  {s.rotulo}
                </Texto>
              ))}
            </View>
          </>
        ) : (
          <Texto variante="rotulo" cor="secundario">
            Nenhuma análise nas últimas {e.semanas.length} semanas.
          </Texto>
        )}
      </Cartao>

      {proximidade && regiao ? (
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Abre o mapa na região do terreno"
          onPress={() => onVerRegiao(proximidade.terreno)}
          style={({ pressed }) => [estilos.alerta, pressed && estilos.pressionado]}
        >
          <TriangleAlert size={22} color={tema.tom.aviso.texto} />
          <View style={estilos.alertaTexto}>
            <Texto variante="rotulo">
              <Texto variante="rotulo" style={{ fontWeight: tema.tipografia.peso.seminegrito }}>Na sua região: </Texto>
              {plural(regiao.total, 'caso', 'casos')} de {regiao.nome} perto da {proximidade.terreno.nome} nos últimos{' '}
              {DIAS_ALERTA} dias.
            </Texto>
            <Texto variante="rotulo" cor="primaria" style={{ fontWeight: tema.tipografia.peso.seminegrito }}>
              Ver no mapa
            </Texto>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

export default memo(VisaoGeral);
