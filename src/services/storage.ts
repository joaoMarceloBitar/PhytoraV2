import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

import type { UsuarioOutput } from '@/types/api';

const CHAVES = {
  refreshToken: 'phytora.refresh_token',
  usuario: 'phytora.usuario',
  deviceId: 'phytora.device_id',
} as const;

export async function lerRefreshToken(): Promise<string | null> {
  return SecureStore.getItemAsync(CHAVES.refreshToken);
}

export async function salvarRefreshToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(CHAVES.refreshToken, token);
}

export async function lerUsuario(): Promise<UsuarioOutput | null> {
  const json = await SecureStore.getItemAsync(CHAVES.usuario);
  if (!json) return null;
  try {
    return JSON.parse(json) as UsuarioOutput;
  } catch {
    return null;
  }
}

export async function salvarUsuario(usuario: UsuarioOutput): Promise<void> {
  await SecureStore.setItemAsync(CHAVES.usuario, JSON.stringify(usuario));
}

export async function limparSessao(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(CHAVES.refreshToken),
    SecureStore.deleteItemAsync(CHAVES.usuario),
  ]);
}

export async function obterDeviceId(): Promise<string> {
  const existente = await SecureStore.getItemAsync(CHAVES.deviceId);
  if (existente) return existente;

  const novo = Crypto.randomUUID();
  await SecureStore.setItemAsync(CHAVES.deviceId, novo);
  return novo;
}
