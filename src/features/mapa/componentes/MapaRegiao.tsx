import type { Ref } from 'react';

import type { Localizacao, TerrenoOutput } from '@/types/api';

import { MOTOR_DO_MAPA } from '../constantes';
import type { ControleMapa, GrupoAproximado, Regiao, RegistroPublico, ResumoMunicipio } from '../tipos';
import MapaGoogle from './MapaGoogle';
import MapaLeaflet from './MapaLeaflet';

export type MapaRegiaoProps = {
  ref?: Ref<ControleMapa>;
  regiaoInicial: Regiao;
  margens: { topo: number; base: number };
  exatos: RegistroPublico[];
  grupos: GrupoAproximado[];
  resumos: ResumoMunicipio[] | null;
  terrenos: TerrenoOutput[];
  terrenoEmFoco: TerrenoOutput | null;
  selecionadoId: string | null;
  linha: [Localizacao, Localizacao] | null;
  onSelecionarRegistro: (registro: RegistroPublico) => void;
  onSelecionarGrupo: (grupo: GrupoAproximado) => void;
  onSelecionarMunicipio: (resumo: ResumoMunicipio) => void;
  onSelecionarTerreno: (terreno: TerrenoOutput) => void;
  onMudarRegiao: (regiao: Regiao) => void;
  onToqueNoMapa: () => void;
};

export default function MapaRegiao(props: MapaRegiaoProps) {
  return MOTOR_DO_MAPA === 'google' ? <MapaGoogle {...props} /> : <MapaLeaflet {...props} />;
}
