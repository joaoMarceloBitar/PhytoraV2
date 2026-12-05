import { useState, type ReactNode } from 'react';
import { TextInput, View } from 'react-native';

import { criarEstilos, useTema } from '../TemaProvider';
import Texto from './Texto';

type CampoTextoProps = {
  valor: string;
  onMudar: (texto: string) => void;
  placeholder?: string;
  /** Limite de caracteres; mostra o contador "N/limite" embaixo. */
  limite?: number;
  /** Texto depois do contador (ex: "seu nome não aparece"). */
  legenda?: string;
  /** Elemento à direita do campo, alinhado embaixo (ex: botão de enviar). */
  acessorio?: ReactNode;
  /** Linhas visíveis antes de o campo passar a rolar. */
  maxLinhas?: number;
  editavel?: boolean;
  onFocus?: () => void;
  accessibilityLabel: string;
};

const useEstilos = criarEstilos((t) => ({
  linha: { flexDirection: 'row', alignItems: 'flex-end', gap: t.espaco.sm },
  caixa: {
    flex: 1,
    borderWidth: 1,
    borderColor: t.cores.borda,
    borderRadius: t.raio.lg,
    backgroundColor: t.cores.superficie,
    paddingHorizontal: t.espaco.md,
    // Borda de 1 a 2 px no foco sem o texto pular: o padding compensa.
    paddingVertical: t.espaco.sm,
  },
  focada: { borderWidth: 2, borderColor: t.cores.primaria, paddingHorizontal: t.espaco.md - 1, paddingVertical: t.espaco.sm - 1 },
  entrada: {
    padding: 0,
    color: t.cores.texto,
    fontFamily: t.tipografia.familia.regular,
    fontSize: t.tipografia.tamanho.corpo,
    lineHeight: Math.round(t.tipografia.tamanho.corpo * t.tipografia.entrelinha),
    textAlignVertical: 'top',
  },
  rodape: { marginTop: t.espaco.xs, paddingHorizontal: t.espaco.xs },
}));

/**
 * Campo de texto livre, de várias linhas, com contador de caracteres. O
 * limite vai no `maxLength` do TextInput, que conta como o Zod da API
 * (unidades UTF-16), então o contador e a validação do servidor batem.
 */
export default function CampoTexto({
  valor,
  onMudar,
  placeholder,
  limite,
  legenda,
  acessorio,
  maxLinhas = 4,
  editavel = true,
  onFocus,
  accessibilityLabel,
}: CampoTextoProps) {
  const tema = useTema();
  const estilos = useEstilos();
  const [focado, setFocado] = useState(false);
  const alturaLinha = Math.round(tema.tipografia.tamanho.corpo * tema.tipografia.entrelinha);
  const rodape = [limite !== undefined ? `${valor.length}/${limite}` : null, legenda].filter(Boolean).join(' · ');

  return (
    <View>
      <View style={estilos.linha}>
        <View style={[estilos.caixa, focado && estilos.focada]}>
          <TextInput
            value={valor}
            onChangeText={onMudar}
            placeholder={placeholder}
            placeholderTextColor={tema.cores.textoSecundario}
            maxLength={limite}
            multiline
            editable={editavel}
            accessibilityLabel={accessibilityLabel}
            onFocus={() => {
              setFocado(true);
              onFocus?.();
            }}
            onBlur={() => setFocado(false)}
            style={[estilos.entrada, { maxHeight: alturaLinha * maxLinhas }]}
          />
        </View>
        {acessorio}
      </View>
      {rodape ? (
        <Texto variante="legenda" cor="secundario" style={estilos.rodape}>
          {rodape}
        </Texto>
      ) : null}
    </View>
  );
}
