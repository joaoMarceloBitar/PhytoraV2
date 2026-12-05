import { ChevronRight } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, View } from 'react-native';

import CulturaIcone from '@/components/CulturaIcone';
import { criarEstilos, Selo, Texto, useTema, type Tema, type TomSelo } from '@/design-system';
import type { CategoriaRegistro } from '@/utils/diagnostico';

import { DIAS_DO_RESUMO, type ResumoTerreno, type SituacaoTerreno } from '../resumo';

type CartaoTerrenoProps = {
  resumo: ResumoTerreno;
  onAbrir: (id: string) => void;
};

const useEstilos = criarEstilos((t) => ({
  cartao: {
    borderRadius: t.raio.xl + 4,
    padding: t.espaco.lg + 2,
    gap: t.espaco.md,
    backgroundColor: t.cores.superficie,
  },
  pressionado: { opacity: 0.88 },
  topo: { flexDirection: 'row', alignItems: 'flex-start', gap: t.espaco.sm + 2 },
  nome: { flex: 1 },
  culturas: { flexDirection: 'row', flexWrap: 'wrap', gap: t.espaco.xs + 2 },
  cultura: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.espaco.xs + 1,
    borderRadius: t.raio.pilula,
    paddingHorizontal: t.espaco.sm + 2,
    paddingVertical: t.espaco.xs,
    backgroundColor: t.cores.fundoMarca,
  },
  analises: { gap: t.espaco.xs + 2 },
  linhaAnalises: { flexDirection: 'row', justifyContent: 'space-between' },
  barra: { flexDirection: 'row', height: 8, gap: 2, borderRadius: t.raio.pilula, overflow: 'hidden' },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.espaco.sm,
    paddingTop: t.espaco.md,
    borderTopWidth: 1,
    borderTopColor: t.cores.borda,
  },
  ponto: { width: 10, height: 10, borderRadius: 5 },
  ultima: { flex: 1 },
}));

const SELOS: Record<Exclude<SituacaoTerreno, 'verificando'>, { rotulo: string; tom: TomSelo }> = {
  doencaPorPerto: { rotulo: 'Doença por perto', tom: 'aviso' },
  semDoencaPorPerto: { rotulo: 'Sem doença por perto', tom: 'sucesso' },
  semDiagnostico: { rotulo: 'Sem diagnóstico', tom: 'neutro' },
};

function corDaCategoria(tema: Tema, categoria: CategoriaRegistro): string {
  return categoria === 'inconclusivo' ? tema.cores.textoSecundario : tema.doenca[categoria].cor;
}

function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`;
}

/** Leitura em voz alta do cartão inteiro, na ordem em que ele aparece. */
function descricao(r: ResumoTerreno): string {
  const partes = [r.terreno.nome, r.detalhes];
  if (r.situacao !== 'verificando') partes.push(SELOS[r.situacao].rotulo);
  if (r.culturas.length > 0) partes.push(`Culturas: ${r.culturas.join(', ')}`);
  if (r.analises.total > 0) {
    partes.push(`${plural(r.analises.total, 'análise', 'análises')} em ${DIAS_DO_RESUMO} dias, ${r.analises.percentualSaudavel}% saudáveis`);
  }
  if (r.ultima) partes.push(`Última análise: ${r.ultima.nome}, em ${r.ultima.data}`);
  return partes.join('. ');
}

/** Um terreno na lista: situação da região, culturas, saúde das análises e a última. */
function CartaoTerreno({ resumo: r, onAbrir }: CartaoTerrenoProps) {
  const tema = useTema();
  const estilos = useEstilos();
  const forte = { fontWeight: tema.tipografia.peso.seminegrito };
  const selo = r.situacao === 'verificando' ? null : SELOS[r.situacao];
  const semDiagnostico = r.situacao === 'semDiagnostico';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={descricao(r)}
      accessibilityHint="Abre o terreno"
      onPress={() => onAbrir(r.terreno.id_terreno)}
      style={({ pressed }) => [estilos.cartao, pressed && estilos.pressionado]}
    >
      <View style={estilos.topo}>
        <View style={estilos.nome}>
          <Texto variante="subtitulo">{r.terreno.nome}</Texto>
          <Texto variante="legenda" cor="secundario">
            {r.detalhes}
          </Texto>
        </View>
        {selo ? <Selo rotulo={selo.rotulo} tom={selo.tom} pilula /> : null}
      </View>

      {r.culturas.length > 0 ? (
        <View style={estilos.culturas}>
          {r.culturas.map((nome, i) => (
            <View key={`${nome}-${i}`} style={estilos.cultura}>
              <CulturaIcone cultura={nome} tamanho={12} />
              <Texto variante="legenda" cor="sobreRealce" style={forte}>
                {nome}
              </Texto>
            </View>
          ))}
        </View>
      ) : (
        <Texto variante="legenda" cor="secundario">
          Nenhuma cultura plantada agora.
        </Texto>
      )}

      {!semDiagnostico ? (
        r.analises.total > 0 ? (
          <View style={estilos.analises}>
            <View style={estilos.linhaAnalises}>
              <Texto variante="legenda">
                {plural(r.analises.total, 'análise', 'análises')} ·{' '}
                <Texto variante="legenda" cor="primaria" style={forte}>
                  {r.analises.percentualSaudavel}% saudáveis
                </Texto>
              </Texto>
              <Texto variante="legenda" cor="secundario">
                {DIAS_DO_RESUMO} dias
              </Texto>
            </View>
            <View style={estilos.barra}>
              {r.analises.saudaveis > 0 ? (
                <View style={{ flex: r.analises.saudaveis, backgroundColor: tema.doenca.saudavel.cor }} />
              ) : null}
              {r.analises.comDoenca > 0 ? (
                <View style={{ flex: r.analises.comDoenca, backgroundColor: tema.tom.aviso.texto }} />
              ) : null}
            </View>
          </View>
        ) : (
          <Texto variante="legenda" cor="secundario">
            Nenhuma análise nos últimos {DIAS_DO_RESUMO} dias.
          </Texto>
        )
      ) : null}

      <View style={estilos.rodape}>
        {r.ultima ? (
          <>
            <View style={[estilos.ponto, { backgroundColor: corDaCategoria(tema, r.ultima.categoria) }]} />
            <Texto variante="rotulo" style={estilos.ultima}>
              Última: <Texto variante="rotulo" style={forte}>{r.ultima.nome}</Texto> · {r.ultima.data}
            </Texto>
          </>
        ) : (
          <Texto variante="rotulo" cor="secundario" style={estilos.ultima}>
            {semDiagnostico ? 'O diagnóstico por foto ainda é só para soja.' : 'Nenhuma análise ainda.'}
          </Texto>
        )}
        <ChevronRight size={18} color={tema.cores.textoSecundario} strokeWidth={2.5} />
      </View>
    </Pressable>
  );
}

export default memo(CartaoTerreno);
