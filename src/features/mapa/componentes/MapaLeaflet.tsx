import { memo, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { criarEstilos, Texto, useTema } from '@/design-system';

import { DOENCAS, RAIO_ALERTA_KM, RAIO_APROXIMADO_M } from '../constantes';
import type { Regiao } from '../tipos';
import { paginaLeaflet } from './leaflet/pagina';
import type { MapaRegiaoProps } from './MapaRegiao';

type MensagemDaPagina =
  | { tipo: 'pronto'; regiao: Regiao }
  | { tipo: 'erro'; motivo: string }
  | { tipo: 'regiao'; regiao: Regiao }
  | { tipo: 'toque' }
  | { tipo: 'registro'; id: string }
  | { tipo: 'grupo'; chave: string }
  | { tipo: 'municipio'; codigo: string }
  | { tipo: 'terreno'; id: string };

const useEstilos = criarEstilos((t) => ({
  aviso: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: t.espaco.xl,
    backgroundColor: t.cores.fundo,
  },
}));

/**
 * Motor Leaflet: o mapa é uma página web (leaflet/pagina.ts) dentro de uma
 * WebView. Funciona no Expo Go sem chave. A tela continua igual: as mesmas
 * props do motor Google, traduzidas em mensagens para a página.
 *
 * Desempenho: a página redesenha tudo a cada mudança dos dados (até 300
 * pontos, o limite da API), com o canvas do Leaflet para os círculos.
 */
function MapaLeaflet({
  ref,
  regiaoInicial,
  margens,
  exatos,
  grupos,
  resumos,
  terrenos,
  terrenoEmFoco,
  selecionadoId,
  linha,
  onSelecionarRegistro,
  onSelecionarGrupo,
  onSelecionarMunicipio,
  onSelecionarTerreno,
  onMudarRegiao,
  onToqueNoMapa,
}: MapaRegiaoProps) {
  const tema = useTema();
  const estilos = useEstilos();
  const web = useRef<WebView>(null);
  const [pronto, setPronto] = useState(false);
  const [falhou, setFalhou] = useState(false);
  // Pedido de animação feito antes de a página carregar: sai assim que ela avisar.
  const animacaoPendente = useRef<{ regiao: Regiao; duracaoMs: number } | null>(null);

  // A página é montada uma vez, com a região inicial e as cores do tema.
  const html = useMemo(
    () =>
      paginaLeaflet({
        regiao: regiaoInicial,
        cores: {
          superficie: tema.cores.superficie,
          texto: tema.cores.texto,
          sobrePrimaria: tema.cores.textoSobrePrimaria,
          terreno: tema.mapa.terreno,
          raio: tema.mapa.raio,
          raioFundo: tema.mapa.raioFundo,
          linha: tema.mapa.linha,
          grupo: tema.mapa.grupo,
          doencas: {
            ferrugem: tema.doenca.ferrugem.cor,
            mancha_alvo: tema.doenca.mancha_alvo.cor,
            mosaico: tema.doenca.mosaico.cor,
            septoria: tema.doenca.septoria.cor,
            saudavel: tema.doenca.saudavel.cor,
          },
        },
        letras: Object.fromEntries(DOENCAS.map((d) => [d.chave, d.letra])),
        raioAproximadoM: RAIO_APROXIMADO_M,
      }),
    // A região inicial só vale na criação; o tema troca a página inteira.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tema],
  );

  const enviar = useCallback((mensagem: object) => {
    web.current?.injectJavaScript(`window.phytora && window.phytora.receber(${JSON.stringify(mensagem)}); true;`);
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      animarPara: (regiao, duracaoMs) => {
        if (pronto) enviar({ tipo: 'animar', regiao, duracaoMs });
        else animacaoPendente.current = { regiao, duracaoMs };
      },
    }),
    [pronto, enviar],
  );

  useEffect(() => {
    if (pronto) enviar({ tipo: 'margens', topo: margens.topo, base: margens.base });
  }, [pronto, margens, enviar]);

  // Só o necessário para desenhar; os objetos completos ficam aqui, para os toques.
  useEffect(() => {
    if (!pronto) return;
    enviar({
      tipo: 'desenhar',
      selecionadoId,
      maior: resumos ? Math.max(1, ...resumos.map((r) => r.total)) : 1,
      foco: terrenoEmFoco
        ? { lat: terrenoEmFoco.localizacao.latitude, lng: terrenoEmFoco.localizacao.longitude, raioM: RAIO_ALERTA_KM * 1000 }
        : null,
      linha: linha ? linha.map((p) => [p.latitude, p.longitude]) : null,
      resumos: resumos
        ? resumos.map((r) => ({ codigo: r.municipio.codigo_ibge, lat: r.centro.latitude, lng: r.centro.longitude, total: r.total }))
        : null,
      grupos: grupos.map((g) => ({
        chave: g.chave,
        lat: g.centro.latitude,
        lng: g.centro.longitude,
        doenca: g.doenca?.chave ?? null,
        total: g.registros.length,
      })),
      exatos: exatos.map((r) => ({
        id: r.id_registro,
        lat: r.localizacao.latitude,
        lng: r.localizacao.longitude,
        doenca: r.doenca?.chave ?? null,
      })),
      terrenos: terrenos.map((t) => ({ id: t.id_terreno, lat: t.localizacao.latitude, lng: t.localizacao.longitude })),
    });
  }, [pronto, exatos, grupos, resumos, terrenos, terrenoEmFoco, selecionadoId, linha, enviar]);

  // Os toques chegam como ids; os objetos certos são os da renderização atual.
  const atuais = useRef({ exatos, grupos, resumos, terrenos });
  atuais.current = { exatos, grupos, resumos, terrenos };

  const receber = useCallback(
    (evento: WebViewMessageEvent) => {
      let mensagem: MensagemDaPagina;
      try {
        mensagem = JSON.parse(evento.nativeEvent.data) as MensagemDaPagina;
      } catch {
        return;
      }
      const dados = atuais.current;
      switch (mensagem.tipo) {
        case 'pronto': {
          setPronto(true);
          setFalhou(false);
          onMudarRegiao(mensagem.regiao);
          const pendente = animacaoPendente.current;
          animacaoPendente.current = null;
          if (pendente) enviar({ tipo: 'animar', ...pendente });
          break;
        }
        case 'erro':
          setFalhou(true);
          break;
        case 'regiao':
          onMudarRegiao(mensagem.regiao);
          break;
        case 'toque':
          onToqueNoMapa();
          break;
        case 'registro': {
          const registro = dados.exatos.find((r) => r.id_registro === mensagem.id);
          if (registro) onSelecionarRegistro(registro);
          break;
        }
        case 'grupo': {
          const grupo = dados.grupos.find((g) => g.chave === mensagem.chave);
          if (grupo) onSelecionarGrupo(grupo);
          break;
        }
        case 'municipio': {
          const resumo = dados.resumos?.find((r) => r.municipio.codigo_ibge === mensagem.codigo);
          if (resumo) onSelecionarMunicipio(resumo);
          break;
        }
        case 'terreno': {
          const terreno = dados.terrenos.find((t) => t.id_terreno === mensagem.id);
          if (terreno) onSelecionarTerreno(terreno);
          break;
        }
      }
    },
    [enviar, onMudarRegiao, onToqueNoMapa, onSelecionarRegistro, onSelecionarGrupo, onSelecionarMunicipio, onSelecionarTerreno],
  );

  return (
    <View style={StyleSheet.absoluteFill}>
      <WebView
        ref={web}
        style={StyleSheet.absoluteFill}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://phytora.local/' }}
        onMessage={receber}
        onLoadStart={() => setPronto(false)}
        // Sem rede, a página nem carrega o Leaflet.
        onError={() => setFalhou(true)}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        overScrollMode="never"
        androidLayerType="hardware"
        cacheEnabled
      />
      {falhou ? (
        <View style={estilos.aviso}>
          <Texto variante="corpoForte">Não foi possível carregar o mapa</Texto>
          <Texto variante="rotulo" cor="secundario" style={{ textAlign: 'center' }}>
            O mapa precisa de internet. Os registros continuam na lista abaixo.
          </Texto>
        </View>
      ) : null}
    </View>
  );
}

export default memo(MapaLeaflet);
