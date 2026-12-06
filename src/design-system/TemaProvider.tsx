import { createContext, ReactNode, useContext } from 'react';
import { StyleSheet } from 'react-native';

import { temaPadrao, type Tema } from './tema';

const TemaContext = createContext<Tema>(temaPadrao);

export function TemaProvider({ tema = temaPadrao, children }: { tema?: Tema; children: ReactNode }) {
  return <TemaContext.Provider value={tema}>{children}</TemaContext.Provider>;
}

export function useTema(): Tema {
  return useContext(TemaContext);
}

export function criarEstilos<T extends StyleSheet.NamedStyles<T>>(fabrica: (tema: Tema) => T) {
  const cache = new WeakMap<Tema, T>();
  return function useEstilos(): T {
    const tema = useTema();
    let estilos = cache.get(tema);
    if (!estilos) {
      estilos = StyleSheet.create(fabrica(tema));
      cache.set(tema, estilos);
    }
    return estilos;
  };
}
