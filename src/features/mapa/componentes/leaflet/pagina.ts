import type { Regiao } from '../../tipos';

/** Tudo que a página precisa saber antes de criar o mapa. Vem do tema e da tela. */
export type ConfigPagina = {
  regiao: Regiao;
  cores: {
    superficie: string;
    texto: string;
    sobrePrimaria: string;
    terreno: string;
    raio: string;
    raioFundo: string;
    linha: string;
    grupo: string;
    /** Por chave de doença, mais `saudavel`. */
    doencas: Record<string, string>;
  };
  /** Letra de cada doença (repete a cor para quem não distingue cores). */
  letras: Record<string, string>;
  raioAproximadoM: number;
};

/**
 * Página HTML do motor Leaflet (ver MapaLeaflet.tsx). Leaflet 1.9.4 vem do
 * cdnjs e as ruas dos servidores do OpenStreetMap, sem chave. A política de uso
 * deles só tolera uso leve (desenvolvimento e demonstração); um app publicado
 * precisa de um provedor de tiles próprio. (O CARTO passou a exigir chave.)
 *
 * Conversa com o app por mensagens:
 * - app → página: `window.phytora.receber({ tipo: 'desenhar' | 'margens' | 'animar', ... })`
 * - página → app: `ReactNativeWebView.postMessage(JSON)` com `pronto`, `erro`,
 *   `regiao`, `toque`, `registro`, `grupo`, `municipio` e `terreno`.
 */
export function paginaLeaflet(config: ConfigPagina): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css">
<style>
  html, body, #mapa { margin: 0; padding: 0; width: 100%; height: 100%; background: #e9e6df; }
  body { font-family: Roboto, system-ui, sans-serif; -webkit-tap-highlight-color: transparent; }
  .leaflet-container { background: #e9e6df; }
  .leaflet-div-icon { background: none; border: 0; }
  .leaflet-control-attribution { font-size: 9px; background: rgba(255,255,255,0.75); }
  .pt { box-sizing: border-box; width: 28px; height: 28px; border-radius: 50%; border: 2px solid var(--sup);
        display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px;
        color: var(--sobre); box-shadow: 0 1px 3px rgba(0,0,0,0.3); position: relative; }
  .pt.sel { width: 40px; height: 40px; border-width: 3px; font-size: 16px; }
  .pt.saudavel, .pt.grupo { background: var(--sup); }
  .pt.grupo { border-style: dashed; }
  .contador { position: absolute; top: -6px; right: -8px; min-width: 18px; height: 18px; border-radius: 9px;
              padding: 0 4px; box-sizing: border-box; background: var(--texto); color: var(--sobre);
              font-size: 11px; display: flex; align-items: center; justify-content: center; }
  .terreno { box-sizing: border-box; width: 36px; height: 36px; border-radius: 10px; border: 3px solid var(--sup);
             background: var(--terreno); display: flex; align-items: center; justify-content: center;
             box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  .municipio { box-sizing: border-box; border-radius: 999px; border: 3px solid var(--sup); background: var(--grupo);
               color: var(--sobre); font-weight: 700; font-size: 14px; display: flex; align-items: center;
               justify-content: center; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
</style>
</head>
<body>
<div id="mapa"></div>
<script>
  var CONFIG = ${JSON.stringify(config)};
  function enviar(msg) { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(msg)); }
  var raiz = document.documentElement.style;
  raiz.setProperty('--sup', CONFIG.cores.superficie);
  raiz.setProperty('--texto', CONFIG.cores.texto);
  raiz.setProperty('--sobre', CONFIG.cores.sobrePrimaria);
  raiz.setProperty('--terreno', CONFIG.cores.terreno);
  raiz.setProperty('--grupo', CONFIG.cores.grupo);
</script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"
        onerror="enviar({ tipo: 'erro', motivo: 'leaflet' })"></script>
<script>
(function () {
  if (!window.L) return;
  var margens = { topo: 0, base: 0 };
  // Zoom em passos de 1/4, perto do zoom contínuo do Google Maps.
  var mapa = L.map('mapa', { zoomControl: false, attributionControl: true, preferCanvas: true, zoomSnap: 0.25, zoomDelta: 0.5 });
  mapa.attributionControl.setPrefix(false);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; colaboradores do OpenStreetMap',
  }).addTo(mapa);
  var camada = L.layerGroup().addTo(mapa);

  // Como no react-native-maps, a altura (latitudeDelta) é que manda: a faixa
  // de latitude ocupa a área visível e a largura sai da proporção da tela.
  function limites(r) {
    return L.latLngBounds(
      [r.latitude - r.latitudeDelta / 2, r.longitude],
      [r.latitude + r.latitudeDelta / 2, r.longitude]
    );
  }
  function opcoesDeMargem() {
    return { paddingTopLeft: [0, margens.topo], paddingBottomRight: [0, margens.base] };
  }

  // Região visível de fato: entre os filtros (topo) e a folha (base).
  function regiaoVisivel() {
    var tamanho = mapa.getSize();
    var topo = Math.min(margens.topo, tamanho.y - 1);
    var base = Math.max(topo + 1, tamanho.y - margens.base);
    var no = mapa.containerPointToLatLng([0, topo]);
    var se = mapa.containerPointToLatLng([tamanho.x, base]);
    return {
      latitude: (no.lat + se.lat) / 2,
      longitude: (no.lng + se.lng) / 2,
      latitudeDelta: Math.abs(no.lat - se.lat),
      longitudeDelta: Math.abs(se.lng - no.lng),
    };
  }

  mapa.fitBounds(limites(CONFIG.regiao));
  mapa.on('moveend', function () { enviar({ tipo: 'regiao', regiao: regiaoVisivel() }); });
  mapa.on('click', function () { enviar({ tipo: 'toque' }); });

  function icone(html, tamanho) {
    return L.divIcon({ html: html, className: '', iconSize: [tamanho, tamanho], iconAnchor: [tamanho / 2, tamanho / 2] });
  }
  function cor(chave) { return CONFIG.cores.doencas[chave || 'saudavel']; }
  function letra(chave) { return chave ? CONFIG.letras[chave] || '?' : '\\u2713'; }
  function marcador(lat, lng, html, tamanho, z, msg) {
    var m = L.marker([lat, lng], { icon: icone(html, tamanho), zIndexOffset: z, keyboard: false });
    m.on('click', function (e) { L.DomEvent.stop(e); enviar(msg); });
    return m.addTo(camada);
  }

  var CASA = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="' + CONFIG.cores.sobrePrimaria +
    '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>' +
    '<path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';

  function desenhar(d) {
    camada.clearLayers();
    if (d.foco) {
      L.circle([d.foco.lat, d.foco.lng], {
        radius: d.foco.raioM, color: CONFIG.cores.raio, weight: 2, dashArray: '14 10',
        fillColor: CONFIG.cores.raio, fillOpacity: 0.08, interactive: false,
      }).addTo(camada);
    }
    if (d.linha) {
      L.polyline(d.linha, { color: CONFIG.cores.linha, weight: 3, dashArray: '8 8', interactive: false }).addTo(camada);
    }
    if (d.resumos) {
      d.resumos.forEach(function (r) {
        var t = Math.round(32 + 32 * Math.sqrt(r.total / Math.max(1, d.maior)));
        marcador(r.lat, r.lng, '<div class="municipio" style="width:' + t + 'px;height:' + t + 'px">' + r.total + '</div>',
          t, 0, { tipo: 'municipio', codigo: r.codigo });
      });
    } else {
      d.grupos.forEach(function (g) {
        var c = cor(g.doenca);
        L.circle([g.lat, g.lng], {
          radius: CONFIG.raioAproximadoM, color: c, weight: 2, dashArray: '10 8',
          fillColor: c, fillOpacity: 0.12, interactive: false,
        }).addTo(camada);
        var sel = d.selecionadoId === g.chave;
        var html = '<div class="pt grupo' + (sel ? ' sel' : '') + '" style="border-color:' + c + ';color:' + c + '">' +
          letra(g.doenca) + (g.total > 1 ? '<span class="contador">' + g.total + '</span>' : '') + '</div>';
        marcador(g.lat, g.lng, html, sel ? 40 : 28, sel ? 1000 : 200, { tipo: 'grupo', chave: g.chave });
      });
      d.exatos.forEach(function (r) {
        var c = cor(r.doenca);
        var sel = d.selecionadoId === r.id;
        var html = r.doenca
          ? '<div class="pt' + (sel ? ' sel' : '') + '" style="background:' + c + '">' + letra(r.doenca) + '</div>'
          : '<div class="pt saudavel' + (sel ? ' sel' : '') + '" style="border-color:' + c + ';color:' + c + '">' + letra(null) + '</div>';
        marcador(r.lat, r.lng, html, sel ? 40 : 28, sel ? 1000 : 100, { tipo: 'registro', id: r.id });
      });
    }
    d.terrenos.forEach(function (t) {
      marcador(t.lat, t.lng, '<div class="terreno">' + CASA + '</div>', 36, 500, { tipo: 'terreno', id: t.id });
    });
  }

  window.phytora = {
    receber: function (msg) {
      if (msg.tipo === 'desenhar') desenhar(msg);
      else if (msg.tipo === 'margens') {
        margens = { topo: msg.topo, base: msg.base };
        // A atribuição (obrigatória) fica logo acima da folha.
        document.querySelectorAll('.leaflet-bottom').forEach(function (el) { el.style.bottom = msg.base + 'px'; });
      } else if (msg.tipo === 'animar') {
        var opcoes = opcoesDeMargem();
        if (msg.duracaoMs > 0) {
          opcoes.duration = msg.duracaoMs / 1000;
          mapa.flyToBounds(limites(msg.regiao), opcoes);
        } else {
          mapa.fitBounds(limites(msg.regiao), opcoes);
        }
      }
    },
  };
  enviar({ tipo: 'pronto', regiao: regiaoVisivel() });
})();
</script>
</body>
</html>`;
}
