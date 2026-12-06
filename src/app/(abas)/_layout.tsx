import { Tabs } from 'expo-router';
import { Camera, House, Map as IconeMapa, MapPin, User } from 'lucide-react-native';
import { View } from 'react-native';

import { criarEstilos, useTema } from '@/design-system';

const useEstilos = criarEstilos((t) => ({
  centro: {
    width: 52,
    height: 52,
    marginTop: -18,
    borderRadius: 26,
    borderWidth: 4,
    borderColor: t.abas.fundo,
    backgroundColor: t.cores.realce,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

export default function AbasLayout() {
  const tema = useTema();
  const estilos = useEstilos();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: tema.abas.fundo },
        headerTintColor: tema.abas.ativo,
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: tema.abas.fundo, borderTopColor: tema.abas.fundo },
        tabBarActiveTintColor: tema.abas.ativo,
        tabBarInactiveTintColor: tema.abas.inativo,
        tabBarLabelStyle: { fontFamily: tema.tipografia.familia.medio },
        headerTitleStyle: { fontFamily: tema.tipografia.familia.seminegrito },
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{
          title: 'Início',
          headerShown: false,
          tabBarIcon: ({ color, size }) => <House color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="mapa"
        options={{
          title: 'Mapa',
          headerShown: false,
          tabBarIcon: ({ color, size }) => <IconeMapa color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="diagnosticar"
        options={{
          title: 'Diagnosticar',
          headerShown: false,
          tabBarIcon: () => (
            <View style={estilos.centro}>
              <Camera color={tema.cores.textoSobreRealce} size={24} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="terrenos"
        options={{
          title: 'Terrenos',
          headerShown: false,
          tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
