import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const LADO_MAXIMO = 1280;

export async function prepararFoto(uri: string, largura: number, altura: number): Promise<string> {
  const contexto = ImageManipulator.manipulate(uri);

  if (Math.max(largura, altura) > LADO_MAXIMO) {
    contexto.resize(largura >= altura ? { width: LADO_MAXIMO } : { height: LADO_MAXIMO });
  }

  const imagem = await contexto.renderAsync();
  const resultado = await imagem.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
  return resultado.uri;
}
