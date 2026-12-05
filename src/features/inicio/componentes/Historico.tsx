import { Image } from 'expo-image';
import { ChevronDown } from 'lucide-react-native';
import { memo, useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';

import { API_URL } from '@/config/api';
import { Botao, criarEstilos, Texto, useTema, type Tema } from '@/design-system';

import type { CategoriaRegistro, ItemHistorico } from '../resumo';

type HistoricoProps = {
  itens: ItemHistorico[];
  onVerDiagnostico: (id: string) => void;
  onVerNoMapa: (item: ItemHistorico) => void;
};

const ALTURA_FOTO = 190;

const useEstilos = criarEstilos((t) => ({
  secao: { paddingHorizontal: t.espaco.xl, gap: t.espaco.md },
  linha: { flexDirection: 'row', gap: t.espaco.md },
  data: { width: 40, alignItems: 'flex-end', paddingTop: t.espaco.md + 2 },
  trilho: { width: 14, alignItems: 'center' },
  trecho: { width: 2 },
  trechoTopo: { height: 18 },
  trechoBase: { flex: 1 },
  ponto: { width: 14, height: 14, borderRadius: 7 },
  // A borda tem sempre a mesma espessura e só muda de cor ao abrir, e o
  // cartão não corta os filhos (a foto já tem os cantos dela): no Android,
  // ligar e desligar o borderWidth de uma View com overflow hidden fazia o
  // conteúdo do cartão sumir depois do primeiro toque.
  cartao: {
    flex: 1,
    marginBottom: t.espaco.md,
    borderRadius: t.raio.lg + 4,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: t.cores.superficie,
  },
  cabecalho: {
    minHeight: t.alvoToque + 16,
    paddingHorizontal: t.espaco.lg - 2,
    paddingVertical: t.espaco.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.espaco.sm + 2,
  },
  textos: { flex: 1 },
  pressionado: { opacity: 0.85 },
  aberto: { paddingHorizontal: t.espaco.sm + 2, paddingBottom: t.espaco.md, gap: t.espaco.sm + 2 },
  foto: { height: ALTURA_FOTO, borderRadius: t.raio.lg, backgroundColor: t.cores.superficieSuave },
  quando: {
    position: 'absolute',
    left: t.espaco.sm + 2,
    bottom: t.espaco.sm + 2,
    borderRadius: t.raio.pilula,
    paddingHorizontal: t.espaco.sm + 2,
    paddingVertical: t.espaco.xs,
    backgroundColor: t.cores.sobreposicao,
  },
  acoes: { flexDirection: 'row', gap: t.espaco.sm },
  acao: { flex: 1, paddingHorizontal: t.espaco.sm },
  vazio: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: t.cores.realceSuave,
    borderRadius: t.raio.xl + 2,
    padding: t.espaco.xxl,
    gap: t.espaco.xs,
  },
}));

function corDaCategoria(tema: Tema, categoria: CategoriaRegistro): string {
  return categoria === 'inconclusivo' ? tema.cores.textoSecundario : tema.doenca[categoria].cor;
}

type LinhaProps = {
  item: ItemHistorico;
  primeiro: boolean;
  ultimo: boolean;
  aberto: boolean;
  onAlternar: (id: string) => void;
  onVerDiagnostico: (id: string) => void;
  onVerNoMapa: (item: ItemHistorico) => void;
};

const LinhaHistorico = memo(function LinhaHistorico({
  item,
  primeiro,
  ultimo,
  aberto,
  onAlternar,
  onVerDiagnostico,
  onVerNoMapa,
}: LinhaProps) {
  const tema = useTema();
  const estilos = useEstilos();
  const cor = corDaCategoria(tema, item.categoria);
  const trilho = { backgroundColor: tema.cores.borda };

  return (
    <View style={estilos.linha}>
      <View style={estilos.data}>
        <Texto variante="destaque">{item.dia}</Texto>
        <Texto variante="legenda" cor="secundario">
          {item.mes}
        </Texto>
      </View>

      <View style={estilos.trilho}>
        <View style={[estilos.trecho, estilos.trechoTopo, !primeiro && trilho]} />
        <View style={[estilos.ponto, { backgroundColor: cor }]} />
        <View style={[estilos.trecho, estilos.trechoBase, !ultimo && trilho]} />
      </View>

      <View style={[estilos.cartao, aberto && { borderColor: cor }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: aberto }}
          accessibilityLabel={`${item.nome}, ${item.terreno}, ${item.dia} de ${item.mes}, confiança ${item.confianca}`}
          accessibilityHint={aberto ? 'Esconde a foto' : 'Mostra a foto do registro'}
          onPress={() => onAlternar(item.id)}
          style={({ pressed }) => [estilos.cabecalho, pressed && estilos.pressionado]}
        >
          <View style={estilos.textos}>
            <Texto variante="corpoForte">{item.nome}</Texto>
            <Texto variante="legenda" cor="secundario">
              {item.terreno} · {item.cultura}
            </Texto>
          </View>
          <Texto variante="rotulo" corPersonalizada={cor} style={{ fontWeight: tema.tipografia.peso.seminegrito }}>
            {item.confianca}
          </Texto>
          <ChevronDown
            size={18}
            color={tema.cores.textoSecundario}
            style={{ transform: [{ rotate: aberto ? '180deg' : '0deg' }] }}
          />
        </Pressable>

        {aberto ? (
          <View style={estilos.aberto}>
            <View>
              <Image
                source={{ uri: `${API_URL}${item.fotoUrl}` }}
                style={estilos.foto}
                contentFit="cover"
                transition={150}
                accessibilityLabel={`Foto da folha registrada em ${item.quando}`}
              />
              <View style={estilos.quando}>
                <Texto variante="legenda">{item.quando}</Texto>
              </View>
            </View>
            <View style={estilos.acoes}>
              <Botao
                titulo="Ver diagnóstico"
                tamanho="compacto"
                style={estilos.acao}
                onPress={() => onVerDiagnostico(item.id)}
              />
              {item.noMapa ? (
                <Botao
                  titulo="Ver no mapa"
                  variante="secundario"
                  tamanho="compacto"
                  style={estilos.acao}
                  onPress={() => onVerNoMapa(item)}
                />
              ) : null}
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
});

/** Últimos diagnósticos em linha do tempo; tocar num deles mostra a foto. */
function Historico({ itens, onVerDiagnostico, onVerNoMapa }: HistoricoProps) {
  const estilos = useEstilos();
  const [aberto, setAberto] = useState<string | null>(null);
  const alternar = useCallback((id: string) => setAberto((atual) => (atual === id ? null : id)), []);

  return (
    <View style={estilos.secao}>
      <View>
        <Texto variante="titulo" accessibilityRole="header">
          Histórico
        </Texto>
        {itens.length > 0 ? (
          <Texto variante="legenda" cor="secundario">
            Toque num registro para ver a foto
          </Texto>
        ) : null}
      </View>

      {itens.length === 0 ? (
        <View style={estilos.vazio}>
          <Texto variante="corpoForte" alinhamento="center">
            Nenhuma análise ainda
          </Texto>
          <Texto variante="rotulo" cor="secundario" alinhamento="center">
            Toque em Analisar folha. O resultado fica salvo aqui, com a foto, a data e o terreno.
          </Texto>
        </View>
      ) : (
        <View>
          {itens.map((item, i) => (
            <LinhaHistorico
              key={item.id}
              item={item}
              primeiro={i === 0}
              ultimo={i === itens.length - 1}
              aberto={aberto === item.id}
              onAlternar={alternar}
              onVerDiagnostico={onVerDiagnostico}
              onVerNoMapa={onVerNoMapa}
            />
          ))}
        </View>
      )}
    </View>
  );
}

export default memo(Historico);
