import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Keyboard, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { criarEstilos } from '../TemaProvider';

type FolhaProps = {
  /** Alturas visíveis em px, da menor para a maior (até 3, como o sheet nativo). */
  alturas: number[];
  indice: number;
  onMudarIndice: (indice: number) => void;
  /** Parte fixa do topo (alça + título), que também serve para arrastar. */
  cabecalho?: ReactNode;
  children: ReactNode;
};

const MOLA = { damping: 22, stiffness: 220, mass: 0.8 };

// Quanto da velocidade do dedo entra na escolha da parada: um gesto rápido
// para cima abre mais, mesmo que o dedo tenha andado pouco.
const PESO_DA_VELOCIDADE = 0.12;

const ALTURA_DA_ALCA = 20;

const useEstilos = criarEstilos((t) => ({
  folha: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: t.cores.superficie,
    borderTopLeftRadius: t.raio.xl,
    borderTopRightRadius: t.raio.xl,
    ...t.sombra.alta,
  },
  alcaArea: {
    height: ALTURA_DA_ALCA,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alca: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: t.cores.borda,
  },
}));

/**
 * Quanto do pé da folha o teclado cobre, em px. No Android o app é
 * edge-to-edge e a janela não encolhe com o teclado; e o KeyboardAvoidingView
 * não alcança uma view absoluta e animada como esta. Por isso a folha mede a
 * própria base na janela e compara com o topo do teclado.
 */
function useTecladoSobre(base: RefObject<View | null>): number {
  const [coberto, setCoberto] = useState(0);
  useEffect(() => {
    const mostrou = Keyboard.addListener('keyboardDidShow', (e) => {
      base.current?.measureInWindow((_x, y, _largura, altura) => {
        setCoberto(Math.max(0, Math.round(y + altura - e.endCoordinates.screenY)));
      });
    });
    const escondeu = Keyboard.addListener('keyboardDidHide', () => setCoberto(0));
    return () => {
      mostrou.remove();
      escondeu.remove();
    };
  }, [base]);
  return coberto;
}

/**
 * Folha que sobe da parte de baixo da tela, com até 3 alturas. Arrasta-se
 * pela alça e pelo cabeçalho; o conteúdo rola por conta própria. A animação e
 * o gesto rodam na thread de interface (Reanimated), sem passar pelo JS a
 * cada quadro.
 *
 * Com o teclado aberto, a área de conteúdo encolhe para o que ficou visível:
 * um campo no pé do conteúdo fica logo acima do teclado.
 */
export default function Folha({ alturas, indice, onMudarIndice, cabecalho, children }: FolhaProps) {
  const estilos = useEstilos();
  // Ocupa a mesma área que a folha, sem animação: a base dela é a base da folha.
  const area = useRef<View>(null);
  const coberto = useTecladoSobre(area);
  const [alturaCabecalho, setAlturaCabecalho] = useState(0);
  const medirCabecalho = (e: LayoutChangeEvent) => setAlturaCabecalho(Math.round(e.nativeEvent.layout.height));
  const alturaMaxima = alturas[alturas.length - 1]!;
  // Deslocamento vertical de cada parada: 0 = totalmente aberta.
  const paradas = alturas.map((a) => alturaMaxima - a);

  const deslocamento = useSharedValue(paradas[indice]!);
  const inicio = useSharedValue(0);

  useEffect(() => {
    deslocamento.value = withSpring(paradas[indice]!, MOLA);
    // `paradas` muda junto com `alturas`; comparar o conteúdo evita reanimar à toa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice, alturas.join(',')]);

  const arrastar = Gesture.Pan()
    .onStart(() => {
      inicio.value = deslocamento.value;
    })
    .onUpdate((e) => {
      const maximo = paradas[0]!;
      deslocamento.value = Math.min(maximo, Math.max(0, inicio.value + e.translationY));
    })
    .onEnd((e) => {
      const alvo = deslocamento.value + e.velocityY * PESO_DA_VELOCIDADE;
      let maisPerto = 0;
      for (let i = 1; i < paradas.length; i++) {
        if (Math.abs(paradas[i]! - alvo) < Math.abs(paradas[maisPerto]! - alvo)) maisPerto = i;
      }
      deslocamento.value = withSpring(paradas[maisPerto]!, MOLA);
      scheduleOnRN(onMudarIndice, maisPerto);
    });

  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [{ translateY: deslocamento.value }],
  }));

  // O conteúdo ocupa só a parte visível (sem a alça, o cabeçalho e o que o
  // teclado cobre), para a lista rolar até o fim e um campo no pé aparecer.
  const alturaConteudo = Math.max(0, alturas[indice]! - ALTURA_DA_ALCA - alturaCabecalho - coberto);

  return (
    <>
      {/* collapsable={false}: o Android removeria esta view (só layout) e não haveria o que medir. */}
      <View ref={area} collapsable={false} pointerEvents="none" style={StyleSheet.absoluteFill} />
      <Animated.View style={[estilos.folha, { height: alturaMaxima }, estiloAnimado]}>
        <GestureDetector gesture={arrastar}>
          <View accessibilityRole="adjustable" accessibilityLabel="Arraste para abrir ou fechar">
            <View style={estilos.alcaArea}>
              <View style={estilos.alca} />
            </View>
            <View onLayout={medirCabecalho}>{cabecalho}</View>
          </View>
        </GestureDetector>
        <View style={{ height: alturaConteudo }}>{children}</View>
      </Animated.View>
    </>
  );
}
