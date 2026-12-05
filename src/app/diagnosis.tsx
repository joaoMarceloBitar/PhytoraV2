import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { API_URL } from '@/config/api';
import { useAuth } from '@/contexts/AuthContext';
import { Botao, Texto, useTema } from '@/design-system';
import TelaResultado, { type AcaoResultado } from '@/features/diagnostico/TelaResultado';
import { resultadoDaAnalise, resultadoDoRegistro, type Resultado } from '@/features/diagnostico/resultado';
import type { DiagnosticResponse } from '@/services/inference';
import type { RegistroOutput } from '@/types/api';

/**
 * Resultado do diagnóstico. Dois caminhos chegam aqui:
 * - `registro`: diagnóstico salvo (POST /registros), vindo de /diagnostico/foto,
 *   com `terreno_nome`;
 * - `diagnosis`: análise rápida (POST /infer, não salva), vinda de /camera,
 *   com `foto` (o arquivo local).
 */
type Params = { registro?: string; diagnosis?: string; foto?: string; terreno_nome?: string };

function lerJson<T>(texto: string | undefined): T | null {
  if (!texto) return null;
  try {
    return JSON.parse(texto) as T;
  } catch {
    return null;
  }
}

export default function Diagnostico() {
  const router = useRouter();
  const { status, usuario } = useAuth();
  const params = useLocalSearchParams<Params>();

  const registro = useMemo(() => lerJson<RegistroOutput>(params.registro), [params.registro]);
  const resultado = useMemo((): Resultado | null => {
    if (registro) return resultadoDoRegistro(registro);
    const analise = lerJson<DiagnosticResponse>(params.diagnosis);
    return analise?.ok ? resultadoDaAnalise(analise) : null;
  }, [registro, params.diagnosis]);

  if (!resultado) return <SemResultado onVoltar={() => router.back()} />;

  let principal: AcaoResultado;
  let secundaria: AcaoResultado;
  if (registro) {
    // A tela da foto volta limpa: "outra folha" é só voltar.
    principal = {
      titulo: resultado.categoria === 'inconclusivo' ? 'Tirar outra foto' : 'Diagnosticar outra folha',
      onPress: () => router.back(),
    };
    secundaria = {
      titulo: 'Ver no terreno',
      onPress: () => router.dismissTo({ pathname: '/terreno/[id]', params: { id: registro.id_terreno } }),
    };
  } else {
    principal = { titulo: 'Analisar outra foto', onPress: () => router.back() };
    // A primeira tela da pilha: welcome para convidado, as abas para quem está logado.
    secundaria = { titulo: 'Voltar para a tela inicial', onPress: () => router.dismissAll() };
  }

  return (
    <TelaResultado
      resultado={resultado}
      fotoUri={registro ? `${API_URL}${registro.foto_url}` : (params.foto ?? null)}
      terrenoNome={params.terreno_nome ?? null}
      modoAnonimo={usuario?.modo_anonimo ?? true}
      logado={status === 'logado'}
      onVoltar={() => router.back()}
      principal={principal}
      secundaria={secundaria}
    />
  );
}

/** Parâmetro ausente ou ilegível: nada para mostrar, só o caminho de volta. */
function SemResultado({ onVoltar }: { onVoltar: () => void }) {
  const tema = useTema();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        gap: tema.espaco.lg,
        padding: tema.espaco.xxl,
        paddingTop: insets.top + tema.espaco.xxl,
        backgroundColor: tema.cores.fundo,
      }}
    >
      <Texto variante="titulo">Não foi possível mostrar o resultado</Texto>
      <Texto variante="corpo" cor="secundario">
        A análise não chegou inteira a esta tela. Volte e tente de novo.
      </Texto>
      <Botao titulo="Voltar" onPress={onVoltar} />
    </View>
  );
}
