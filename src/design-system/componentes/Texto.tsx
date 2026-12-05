import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { criarEstilos, useTema } from '../TemaProvider';
import type { Tema } from '../tema';

export type VarianteTexto =
  | 'display'
  | 'titulo'
  | 'subtitulo'
  | 'destaque'
  | 'corpo'
  | 'corpoForte'
  | 'rotulo'
  | 'legenda'
  | 'sobretitulo'
  | 'marca'
  | 'numero';

type CorTexto = 'texto' | 'secundario' | 'sobrePrimaria' | 'primaria' | 'sobreRealce' | 'erro';

type TextoProps = TextProps & {
  variante?: VarianteTexto;
  cor?: CorTexto;
  /** Cor fora da escala do tema (ex: texto de um selo). Prefira `cor`. */
  corPersonalizada?: string;
  alinhamento?: TextStyle['textAlign'];
};

const cores = (t: Tema): Record<CorTexto, string> => ({
  texto: t.cores.texto,
  secundario: t.cores.textoSecundario,
  sobrePrimaria: t.cores.textoSobrePrimaria,
  primaria: t.cores.primaria,
  sobreRealce: t.cores.textoSobreRealce,
  erro: t.cores.erro,
});

/** A família da Poppins que corresponde ao peso pedido (cada peso é um arquivo). */
function familiaDoPeso(t: Tema, peso: TextStyle['fontWeight']): string {
  const f = t.tipografia.familia;
  switch (String(peso ?? '400')) {
    case '700':
    case '800':
    case '900':
    case 'bold':
      return f.negrito;
    case '600':
      return f.seminegrito;
    case '500':
      return f.medio;
    default:
      return f.regular;
  }
}

const useEstilos = criarEstilos((t) => {
  const tam = t.tipografia.tamanho;
  const peso = t.tipografia.peso;
  const linha = (n: number) => Math.round(n * t.tipografia.entrelinha);
  return {
    display: { fontSize: tam.display, lineHeight: linha(tam.display), fontWeight: peso.negrito },
    titulo: { fontSize: tam.titulo, lineHeight: linha(tam.titulo), fontWeight: peso.seminegrito },
    subtitulo: { fontSize: tam.subtitulo, lineHeight: linha(tam.subtitulo), fontWeight: peso.seminegrito },
    destaque: { fontSize: tam.destaque, lineHeight: linha(tam.destaque), fontWeight: peso.seminegrito },
    corpo: { fontSize: tam.corpo, lineHeight: linha(tam.corpo), fontWeight: peso.regular },
    corpoForte: { fontSize: tam.corpo, lineHeight: linha(tam.corpo), fontWeight: peso.seminegrito },
    rotulo: { fontSize: tam.rotulo, lineHeight: linha(tam.rotulo), fontWeight: peso.regular },
    legenda: { fontSize: tam.legenda, lineHeight: linha(tam.legenda), fontWeight: peso.regular },
    sobretitulo: {
      fontSize: tam.legenda,
      lineHeight: linha(tam.legenda),
      fontWeight: peso.negrito,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
    },
    // O nome do app, espaçado como no Figma.
    marca: {
      fontSize: tam.subtitulo + 2,
      lineHeight: linha(tam.subtitulo + 2),
      fontWeight: peso.negrito,
      letterSpacing: 3.2,
      textTransform: 'uppercase',
    },
    numero: { fontSize: tam.numero, lineHeight: tam.numero + 4, fontWeight: peso.negrito },
  };
});

/** Todo texto das telas novas passa por aqui: tamanho, peso e cor vêm do tema. */
export default function Texto({
  variante = 'corpo',
  cor = 'texto',
  corPersonalizada,
  alinhamento,
  style,
  ...props
}: TextoProps) {
  const tema = useTema();
  const estilos = useEstilos();
  // O peso pode vir da variante ou de um `style` por cima dela; a família é
  // escolhida pelo peso final, e o `fontWeight` zera para o Android não
  // engrossar de novo uma família que já é negrita.
  const peso = StyleSheet.flatten([estilos[variante], style]).fontWeight;
  return (
    <Text
      style={[
        estilos[variante],
        { color: corPersonalizada ?? cores(tema)[cor] },
        alinhamento ? { textAlign: alinhamento } : null,
        style,
        { fontFamily: familiaDoPeso(tema, peso), fontWeight: 'normal' },
      ]}
      {...props}
    />
  );
}
