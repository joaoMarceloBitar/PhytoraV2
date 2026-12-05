import type { Ref } from 'react';

import type { Localizacao, TerrenoOutput } from '@/types/api';

import { MOTOR_DO_MAPA } from '../constantes';
import type { ControleMapa, GrupoAproximado, Regiao, RegistroPublico, ResumoMunicipio } from '../tipos';
import MapaGoogle from './MapaGoogle';
import MapaLeaflet from './MapaLeaflet';

export type MapaRegiaoProps = {
  ref?: Ref<ControleMapa>;
  regiaoInicial: Regiao;
  /** Espaço ocupado pela folha e pelos filtros, para o mapa não esconder nada atrás deles. */
  margens: { topo: number; base: number };
  exatos: RegistroPublico[];
  grupos: GrupoAproximado[];
  /** Preenchido só no panorama (mapa afastado); aí os pontos não aparecem. */
  resumos: ResumoMunicipio[] | null;
  terrenos: TerrenoOutput[];
  /** Terreno com o raio de 15 km desenhado. */
  terrenoEmFoco: TerrenoOutput | null;
  selecionadoId: string | null;
  /** Linha entre o registro selecionado e o terreno do usuário mais perto. */
  linha: [Localizacao, Localizacao] | null;
  onSelecionarRegistro: (registro: RegistroPublico) => void;
  onSelecionarGrupo: (grupo: GrupoAproximado) => void;
  onSelecionarMunicipio: (resumo: ResumoMunicipio) => void;
  onSelecionarTerreno: (terreno: TerrenoOutput) => void;
  onMudarRegiao: (regiao: Regiao) => void;
  onToqueNoMapa: () => void;
};

/**
 * O mapa da região, com um de dois motores atrás das mesmas props:
 *
 * - `leaflet` (padrão): Leaflet + OpenStreetMap numa WebView. Funciona no Expo
 *   Go sem chave nenhuma. Provisório: os tiles gratuitos só servem para
 *   desenvolvimento e demonstração.
 * - `google`: react-native-maps com Google Maps nativo. Mais fluido, mas no
 *   Expo Go depende da chave do próprio Expo, que o Google passou a recusar
 *   ("Authorization failure"); volta a valer num build próprio (etapa 3) com
 *   chave nossa.
 *
 * Escolhido por EXPO_PUBLIC_MAPA no .env do app.
 */
export default function MapaRegiao(props: MapaRegiaoProps) {
  return MOTOR_DO_MAPA === 'google' ? <MapaGoogle {...props} /> : <MapaLeaflet {...props} />;
}
