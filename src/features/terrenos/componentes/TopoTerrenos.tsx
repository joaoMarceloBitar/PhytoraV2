import { Plus } from 'lucide-react-native';
import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Botao, criarEstilos, Texto, useTema } from '@/design-system';

import { DIAS_DO_RESUMO, type ResumoTerrenos } from '../resumo';

type TopoTerrenosProps = {
  /** Espaço da barra de status. */
  margemTopo: number;
  /** Nulo enquanto carrega ou sem terrenos: os números não aparecem. */
  totais: ResumoTerrenos['totais'] | null;
  onNovo: () => void;
};

const useEstilos = criarEstilos((t) => ({
  topo: {
    backgroundColor: t.cores.fundoMarca,
    paddingHorizontal: t.espaco.xl,
    // Espaço para a parte escura subir por cima, com os cantos arredondados.
    paddingBottom: t.espaco.xxxl * 2,
    gap: t.espaco.xl,
    overflow: 'hidden',
  },
  folha: { position: 'absolute', right: -44, top: 70, opacity: 0.45, transform: [{ scaleX: -1 }] },
  cabecalho: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  nome: { letterSpacing: 1.6 },
  totais: { flexDirection: 'row', gap: t.espaco.sm + 2 },
  total: { flex: 1, borderRadius: t.raio.xl - 2, padding: t.espaco.md, backgroundColor: t.cores.superficie },
}));

function Total({ valor, rotulo }: { valor: string; rotulo: string }) {
  const tema = useTema();
  const estilos = useEstilos();
  return (
    <View style={estilos.total} accessible accessibilityLabel={`${valor} ${rotulo}`}>
      <Texto variante="titulo" style={{ fontWeight: tema.tipografia.peso.negrito }}>
        {valor}
      </Texto>
      <Texto variante="legenda" cor="secundario">
        {rotulo}
      </Texto>
    </View>
  );
}

/** Parte clara da aba Terrenos: título, botão de cadastro e os totais. */
function TopoTerrenos({ margemTopo, totais, onNovo }: TopoTerrenosProps) {
  const tema = useTema();
  const estilos = useEstilos();

  return (
    <View style={[estilos.topo, { paddingTop: margemTopo + tema.espaco.xl }]}>
      <Svg width={140} height={140} viewBox="0 0 150 150" style={estilos.folha} pointerEvents="none">
        <Path d="M20 140C10 80 40 20 120 10c-5 70-40 120-100 130Z" fill={tema.cores.realce} />
      </Svg>

      <View style={estilos.cabecalho}>
        <View>
          <Texto variante="rotulo" cor="primaria">
            Seus
          </Texto>
          <Texto variante="display" cor="primaria" style={estilos.nome} accessibilityRole="header">
            Terrenos
          </Texto>
        </View>
        <Botao
          titulo="Novo"
          tamanho="compacto"
          icone={<Plus size={18} color={tema.cores.realce} strokeWidth={2.5} />}
          onPress={onNovo}
        />
      </View>

      {totais ? (
        <View style={estilos.totais}>
          <Total valor={totais.areaHa === null ? '—' : String(totais.areaHa).replace('.', ',')} rotulo="hectares" />
          <Total valor={String(totais.culturasAtivas)} rotulo={totais.culturasAtivas === 1 ? 'cultura ativa' : 'culturas ativas'} />
          <Total valor={String(totais.analises)} rotulo={`análises em ${DIAS_DO_RESUMO} dias`} />
        </View>
      ) : null}
    </View>
  );
}

export default memo(TopoTerrenos);
