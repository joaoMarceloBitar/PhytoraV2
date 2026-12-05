import { Camera } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { criarEstilos, Texto, useTema } from '@/design-system';

const TAMANHO = 220;
const BOTAO = 176;
const HALO = 196;

const useEstilos = criarEstilos((t) => ({
  caixa: { width: TAMANHO, height: TAMANHO, alignItems: 'center', justifyContent: 'center' },
  arcos: { position: 'absolute', top: 0, left: 0 },
  halo: {
    width: HALO,
    height: HALO,
    borderRadius: HALO / 2,
    backgroundColor: t.cores.realceSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botao: {
    width: BOTAO,
    height: BOTAO,
    borderRadius: BOTAO / 2,
    backgroundColor: t.cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.espaco.sm,
    ...t.sombra.media,
  },
  pressionado: { opacity: 0.88, transform: [{ scale: 0.97 }] },
}));

/** O botão grande de análise fitopatológica, com dois arcos em volta. */
function BotaoAnalisar({ onPress }: { onPress: () => void }) {
  const tema = useTema();
  const estilos = useEstilos();
  const r = TAMANHO / 2 - 6;
  const c = TAMANHO / 2;

  return (
    <View style={estilos.caixa}>
      <Svg width={TAMANHO} height={TAMANHO} style={estilos.arcos} pointerEvents="none">
        <Circle cx={c} cy={c} r={r} stroke={tema.cores.primaria} strokeOpacity={0.15} strokeWidth={2} fill="none" />
        {/* Arco de cima à direita e de baixo à esquerda, como uma mira. */}
        <Path
          d={`M${c} ${c - r} A${r} ${r} 0 0 1 ${c + r * 0.866} ${c - r / 2}`}
          stroke={tema.cores.primaria}
          strokeOpacity={0.6}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d={`M${c} ${c + r} A${r} ${r} 0 0 1 ${c - r * 0.866} ${c + r / 2}`}
          stroke={tema.cores.primaria}
          strokeOpacity={0.6}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      </Svg>
      <View style={estilos.halo}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Analisar folha"
          accessibilityHint="Abre a câmera para fotografar uma folha e diagnosticar a doença"
          onPress={onPress}
          style={({ pressed }) => [estilos.botao, pressed && estilos.pressionado]}
        >
          <Camera size={44} color={tema.cores.realce} strokeWidth={1.8} />
          <Texto variante="destaque" cor="sobrePrimaria" alinhamento="center">
            {'Analisar\nfolha'}
          </Texto>
        </Pressable>
      </View>
    </View>
  );
}

export default memo(BotaoAnalisar);
