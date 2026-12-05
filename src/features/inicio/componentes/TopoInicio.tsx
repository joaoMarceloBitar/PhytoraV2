import { memo } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { criarEstilos, Texto, useTema } from '@/design-system';

import BotaoAnalisar from './BotaoAnalisar';

type TopoInicioProps = {
  /** Espaço da barra de status. */
  margemTopo: number;
  inicial: string;
  /** "Terça, 28 de outubro · Santa Maria" */
  subtitulo: string;
  onAnalisar: () => void;
  onPerfil: () => void;
};

const useEstilos = criarEstilos((t) => ({
  topo: {
    backgroundColor: t.cores.fundoMarca,
    // Espaço para a parte escura subir por cima, com os cantos arredondados.
    paddingBottom: t.espaco.xxxl * 2,
    overflow: 'hidden',
  },
  folhaEsquerda: { position: 'absolute', left: -46, top: 110, opacity: 0.5 },
  folhaDireita: { position: 'absolute', right: -40, top: 230, opacity: 0.45, transform: [{ scaleX: -1 }] },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.espaco.xl,
  },
  avatar: {
    width: t.alvoToque,
    height: t.alvoToque,
    borderRadius: t.alvoToque / 2,
    backgroundColor: t.cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  analise: {
    alignItems: 'center',
    gap: t.espaco.lg,
    paddingTop: t.espaco.xxxl,
    paddingHorizontal: t.espaco.xl,
  },
  frase: { maxWidth: 290 },
}));

function Folha({ cor, estilo }: { cor: string; estilo: object }) {
  return (
    <Svg width={150} height={150} viewBox="0 0 150 150" style={estilo} pointerEvents="none">
      <Path d="M20 140C10 80 40 20 120 10c-5 70-40 120-100 130Z" fill={cor} />
    </Svg>
  );
}

/** Parte clara da Início: marca, data e o botão de análise. */
function TopoInicio({ margemTopo, inicial, subtitulo, onAnalisar, onPerfil }: TopoInicioProps) {
  const tema = useTema();
  const estilos = useEstilos();

  return (
    <View style={[estilos.topo, { paddingTop: margemTopo + tema.espaco.lg }]}>
      <Folha cor={tema.cores.realce} estilo={estilos.folhaEsquerda} />
      <Folha cor={tema.cores.realce} estilo={estilos.folhaDireita} />

      <View style={estilos.cabecalho}>
        <View>
          <Texto variante="marca" cor="primaria" accessibilityRole="header">
            Phytora
          </Texto>
          <Texto variante="legenda" cor="secundario">
            {subtitulo}
          </Texto>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Abrir o perfil" onPress={onPerfil} style={estilos.avatar}>
          <Texto variante="destaque" corPersonalizada={tema.cores.realce}>
            {inicial}
          </Texto>
        </Pressable>
      </View>

      <View style={estilos.analise}>
        <BotaoAnalisar onPress={onAnalisar} />
        <Texto variante="rotulo" alinhamento="center" style={estilos.frase}>
          Aponte a câmera para <Texto variante="rotulo" style={{ fontWeight: tema.tipografia.peso.seminegrito }}>uma folha de soja</Texto>.
          Em segundos você sabe se ela está doente e o que fazer.
        </Texto>
      </View>
    </View>
  );
}

export default memo(TopoInicio);
