import type { Localizacao, MunicipioOutput } from '@/types/api';

export const formatarArea = (hectares: number) => `${String(hectares).replace('.', ',')} ha`;

export const formatarMunicipio = (municipio: MunicipioOutput | null) =>
  municipio ? `${municipio.nome}/${municipio.uf}` : 'Município não identificado';

export const formatarCoordenadas = ({ latitude, longitude }: Localizacao) =>
  `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

export const formatarNomeCultura = (nome: string) => nome.charAt(0).toUpperCase() + nome.slice(1);

export function formatarDataHora(iso: string): string {
  const d = new Date(iso);
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()} ${dois(d.getHours())}:${dois(d.getMinutes())}`;
}

export const formatarConfianca = (confianca: number) =>
  `${(confianca * 100).toFixed(1).replace('.', ',')}%`;

export function formatarMomento(iso: string, agora = new Date()): string {
  const d = new Date(iso);
  const dois = (n: number) => String(n).padStart(2, '0');
  const hora = `${dois(d.getHours())}:${dois(d.getMinutes())}`;
  const inicioDoDia = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const dias = Math.round((inicioDoDia(agora) - inicioDoDia(d)) / 86_400_000);
  if (dias === 0) return `hoje às ${hora}`;
  if (dias === 1) return `ontem às ${hora}`;
  const ano = d.getFullYear() === agora.getFullYear() ? '' : `/${d.getFullYear()}`;
  return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}${ano} às ${hora}`;
}

export function formatarTempoRelativo(iso: string, agora = new Date()): string {
  const data = new Date(iso);
  const inicioDoDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const dias = Math.round((inicioDoDia(agora) - inicioDoDia(data)) / 86_400_000);
  if (dias <= 0) return 'hoje';
  if (dias === 1) return 'ontem';
  return `há ${dias} dias`;
}
