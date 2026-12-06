export interface RegistrarInput {
  nome: string;
  email: string;
  senha: string;
  device_id: string;
  modo_anonimo: boolean;
}

export interface LoginInput {
  email: string;
  senha: string;
  device_id: string;
}

export interface RefreshInput {
  refresh_token: string;
}

export interface UsuarioOutput {
  id_user: string;
  nome: string;
  email: string;
  modo_anonimo: boolean;
}

export interface AuthOutput {
  access_token: string;
  refresh_token: string;
  usuario: UsuarioOutput;
}

export interface RefreshOutput {
  access_token: string;
  refresh_token: string;
}

export interface Localizacao {
  latitude: number;
  longitude: number;
}

export interface MunicipioOutput {
  codigo_ibge: string;
  nome: string;
  uf: string;
}

export interface CulturaOutput {
  id_cultura: string;
  nome: string;
}

export interface CulturaPlantadaOutput {
  id_cultura_plantada: string;
  id_terreno: string;
  cultura: CulturaOutput;
  data_plantio: string;
  safra: string;
  encerrada_em: string | null;
}

export interface TerrenoOutput {
  id_terreno: string;
  nome: string;
  area_hectares: number | null;
  localizacao: Localizacao;
  municipio: MunicipioOutput | null;
  criado_em: string;
  culturas_ativas: CulturaPlantadaOutput[];
}

export interface TerrenoDetalheOutput extends TerrenoOutput {
  culturas_encerradas: CulturaPlantadaOutput[];
}

export interface TerrenoInput {
  nome: string;
  area_hectares: number | null;
  localizacao: Localizacao;
}

export interface CulturaPlantadaInput {
  id_cultura: string;
  data_plantio: string;
  safra: string;
}

export interface EditarCulturaPlantadaInput {
  data_plantio: string;
  safra: string;
}

export type OrigemFoto = 'camera' | 'galeria';

export interface PredicaoOutput {
  classe: string;
  confianca: number;
}

export interface RegistroOutput {
  id_registro: string;
  id_terreno: string;
  id_cultura_plantada: string;
  cultura: CulturaOutput;
  doenca: { id_doenca: string; nome: string } | null;
  classe_modelo: string;
  confianca: number;
  inconclusivo: boolean;
  top_predicoes: PredicaoOutput[];
  versao_modelo: string;
  foto_url: string;
  localizacao: Localizacao;
  precisao_gps_m: number | null;
  origem_localizacao: 'gps' | 'terreno';
  origem_foto: OrigemFoto;
  municipio: MunicipioOutput | null;
  data_registro: string;
}

export interface RegistroPublicoOutput {
  id_registro: string;
  doenca: { chave: string; nome: string } | null;
  cultura: string;
  data_registro: string;
  confianca: number;
  foto_url: string;
  precisao: 'exato' | 'municipio';
  localizacao: Localizacao;
  municipio: MunicipioOutput | null;
  total_comentarios: number;
}

export interface ComentarioOutput {
  id_comentario: string;
  texto: string;
  criado_em: string;
  papel: 'autor_registro' | 'produtor';
  meu: boolean;
}

export interface ComentariosOutput {
  comentarios: ComentarioOutput[];
}

export interface FeedRegistrosOutput {
  registros: RegistroPublicoOutput[];
  truncado: boolean;
}

export interface ResumoMunicipioOutput {
  municipio: MunicipioOutput;
  centro: Localizacao;
  total: number;
}

export interface ErroOutput {
  ok: false;
  error: string;
  detalhes?: { campo: string; mensagem: string }[];
}
