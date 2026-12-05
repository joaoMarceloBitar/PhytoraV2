import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Texto, useTema } from '@/design-system';

type AnelConfiancaProps = {
  /** De 0 a 1. */
  confianca: number;
  cor: string;
  tamanho?: number;
};

const ESPESSURA = 10;

/** A confiança do modelo como um anel, com o percentual no meio. */
export default function AnelConfianca({ confianca, cor, tamanho = 96 }: AnelConfiancaProps) {
  const tema = useTema();
  const raio = (tamanho - ESPESSURA) / 2;
  const volta = 2 * Math.PI * raio;
  const percentual = Math.round(confianca * 100);

  return (
    <View
      style={{ width: tamanho, height: tamanho, alignItems: 'center', justifyContent: 'center' }}
      accessible
      accessibilityLabel={`Confiança de ${percentual} por cento`}
    >
      <Svg width={tamanho} height={tamanho} style={{ position: 'absolute' }}>
        <Circle cx={tamanho / 2} cy={tamanho / 2} r={raio} stroke={tema.cores.borda} strokeWidth={ESPESSURA} fill="none" />
        <Circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={raio}
          stroke={cor}
          strokeWidth={ESPESSURA}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${volta * Math.min(1, Math.max(0, confianca))} ${volta}`}
          // Começa no topo e anda no sentido horário.
          transform={`rotate(-90 ${tamanho / 2} ${tamanho / 2})`}
        />
      </Svg>
      <Texto variante="subtitulo" style={{ fontWeight: tema.tipografia.peso.negrito }}>
        {percentual}%
      </Texto>
    </View>
  );
}
