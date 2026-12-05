# Design system do app

> Criado em 2026-10-24, junto com a tela do mapa (etapa 6/7). Código em `src/design-system/`.
> **Demanda aberta:** migrar o resto do app para ele antes da mudança de UI planejada (lista no fim).

## Por que existe

O app vai passar por uma mudança de visual. Para ela custar pouco, nenhuma tela nova escolhe cor, tamanho de fonte, espaçamento ou sombra por conta própria: tudo vem de um **tema**. Mudar o visual é trocar os valores do tema, não editar tela por tela.

## Camadas

```
tokens.ts      valores brutos (paleta, espaços, raios, tipografia, sombras)
   ↓
tema.ts        papéis: "superfície", "texto secundário", "doença: ferrugem", "risco: alto"
   ↓
TemaProvider   entrega o tema por contexto; useTema() e criarEstilos()
   ↓
componentes/   Texto, Botao, Chip, Cartao, Selo, Segmentado, Folha
   ↓
telas          só usam o tema e os componentes (ex: src/features/mapa)
```

- **Tokens não são usados direto pelas telas.** Uma tela pede `tema.cores.textoSecundario`, nunca `paleta.cinza600`. Assim o mesmo papel pode mudar de cor sem caçar ocorrências.
- **Cores com significado são tokens semânticos**: `tema.doenca.ferrugem.cor`, `tema.risco.alto`, `tema.tom.aviso`. O nome e a letra de cada doença ficam no domínio (`features/mapa/constantes.ts`), não no tema.
- **Trocar o tema inteiro** (nova identidade, modo escuro): criar outro objeto `Tema` e passá-lo em `<TemaProvider tema={...}>` no `src/app/_layout.tsx`.
- **Trecho escuro numa tela**: `temaEscuro` (verde-escuro, texto creme, lima como primária, cores de doença mais claras). Envolva o trecho em `<TemaProvider tema={temaEscuro}>` e os componentes se adaptam; um trecho claro dentro dele volta com `<TemaProvider>`. Os estilos de quem está dentro precisam ser criados por um componente de dentro (o `criarEstilos` lê o tema do contexto). Exemplo: `features/inicio/TelaInicio.tsx`.

## Identidade visual (2026-10-28)

Vinda do Figma antigo (arquivo `dunYeQDRuFEhEsLfJrmBha`), aplicada a partir da tela Início:

- **Paleta**: `creme` `#F4F1EA` (papel `cores.fundoMarca`), `lima` `#B0D182` (`cores.realce`, com `realceSuave` translúcido e `textoSobreRealce`), `verdeMedio` `#6A8E4E`, e o verde-escuro de sempre (`#2C473E`). O papel `cores.destaque` (areia) saiu: só o botão central das abas o usava, e agora ele usa `realce`.
- **Barra de abas**: fundo `verde950`, ativa em lima, inativa em `cinza300`.
- **Fonte**: Poppins em 4 pesos (400, 500, 600, 700), carregada no `src/app/_layout.tsx` com `useFonts` (o Expo Go não embute fontes; num build próprio dá para trocar pelo plugin do `expo-font`). Cada peso é uma família: o `Texto` escolhe a família pelo `fontWeight` final (da variante ou de um `style` por cima) e zera o `fontWeight`, senão o Android engrossa de novo uma família que já é negrita. Fora do `Texto`, use `tema.tipografia.familia.*` (ex: rótulos da barra de abas).
- **Variantes novas do `Texto`**: `marca` (nome do app, espaçado e em maiúsculas) e `numero` (números grandes de estatística). `titulo`, `subtitulo`, `destaque` e `corpoForte` passaram de 700 para 600, porque a Poppins 700 pesa mais que a Roboto. Cor nova: `sobreRealce`.

## Como usar numa tela

```tsx
import { criarEstilos, Texto, Botao, useTema } from '@/design-system';

const useEstilos = criarEstilos((t) => ({
  caixa: { padding: t.espaco.lg, gap: t.espaco.sm, backgroundColor: t.cores.superficie },
}));

export default function Exemplo() {
  const estilos = useEstilos();
  return (
    <View style={estilos.caixa}>
      <Texto variante="subtitulo">Título</Texto>
      <Texto variante="rotulo" cor="secundario">Detalhe</Texto>
      <Botao titulo="Salvar" onPress={salvar} />
    </View>
  );
}
```

`criarEstilos` monta o `StyleSheet` **uma vez por tema** (cache), então o custo é o mesmo de um `StyleSheet.create` no topo do arquivo.

## Componentes

| Componente | Para quê |
|---|---|
| `Texto` | todo texto. Variantes: `display`, `titulo`, `subtitulo`, `destaque`, `corpo`, `corpoForte`, `rotulo`, `legenda`, `sobretitulo`. Cores: `texto`, `secundario`, `sobrePrimaria`, `primaria`, `erro` |
| `Botao` | `primario`, `secundario` (contorno) e `texto`; `compacto`; `carregando`; área de toque ≥ 44 px |
| `Chip` | filtro que liga/desliga, com bolinha de cor opcional (cheia ou vazada) e versão flutuante sobre o mapa |
| `Cartao` | bloco com fundo `superficie` ou `suave`, opcionalmente elevado e tocável |
| `Selo` | rótulo de estado: tons `neutro`, `sucesso`, `aviso`, `perigo`, `info`, `realce` (o lima da marca, para destacar um papel como "Autor do registro") e `risco.*` |
| `Segmentado` | escolha única entre poucas opções (ex: 7/14/30 dias) |
| `Folha` | folha que sobe do rodapé com até 3 alturas; gesto e animação na thread de interface (Reanimated + Gesture Handler). A área de conteúdo desconta a alça, o cabeçalho e **a parte que o teclado cobre** (o Android é edge-to-edge e a janela não encolhe; o `KeyboardAvoidingView` não alcança uma view absoluta e animada), então um campo no pé do conteúdo fica acima do teclado |
| `CampoTexto` | texto livre de várias linhas, com contador "N/limite", legenda e um acessório à direita (ex: botão de enviar); borda de 2 px na cor primária no foco |

## Desempenho (meta: utilizável em celulares atuais, inclusive os de entrada)

- Estilos criados uma vez por tema; componentes de lista e de mapa memorizados (`memo`).
- A `Folha` anima com Reanimated: arrastar não passa pelo JavaScript a cada quadro.
- No mapa, marcadores com visual próprio acompanham mudanças (`tracksViewChanges`) só até o primeiro desenho; acima de 300 pontos, ou com o mapa afastado, a tela troca para o panorama por município.
- Listas com `FlatList` e janela de renderização curta; fotos com cache em disco (`expo-image`).

## Demanda: migrar o resto do app

As telas abaixo ainda usam `src/constants/colors.ts` (`COLORS`), cores escritas no próprio arquivo ou os componentes antigos (`components/Button.tsx`, `TextField.tsx`). Migrar cada uma para `Texto`, `Botao`, `criarEstilos` e o tema, e por fim apagar `COLORS`, `Button` antigo e `constants/theme.ts`/`spacing.ts` se não sobrarem usos.

| Tela / componente | Situação |
|---|---|
| `features/mapa/*`, `(abas)/mapa.tsx`, `(abas)/_layout.tsx` | ✅ no design system |
| `features/inicio/*`, `(abas)/inicio.tsx` | ✅ no design system (nova, 2026-10-28) |
| `features/terrenos/*`, `(abas)/terrenos.tsx` | ✅ no design system (redesenhada, 2026-10-28). Ainda usa o `CulturaIcone` antigo, que pega `COLORS` só no ícone de folha genérico |
| `welcome.tsx`, `login.tsx`, `register.tsx`, `components/AuthForm.tsx`, `EscolhaPrivacidade.tsx` | a migrar |
| `(abas)/diagnosticar.tsx`, `(abas)/perfil.tsx` | a migrar |
| `terreno/*`, `cultura/*`, `components/FormularioTerreno.tsx`, `CamposPlantio.tsx`, `CampoData.tsx`, `TelaFormulario.tsx`, `EstadoTela.tsx`, `EtiquetaCultura.tsx` | a migrar |
| `diagnostico/*`, `registro/[id].tsx`, `diagnosis.tsx`, `camera.tsx`, `culture-selection.tsx`, `CultureCard.tsx`, `CulturaIcone.tsx` | a migrar |
| `components/Button.tsx`, `TextField.tsx` | substituir por `Botao` e um `CampoTexto` novo no design system |
| `src/app/_layout.tsx` (cabeçalhos da pilha usam `COLORS`) | a migrar |
| Template do Expo: `app-tabs*.tsx`, `themed-*.tsx`, `animated-icon*`, `hint-row.tsx`, `external-link.tsx`, `web-badge.tsx`, `ui/collapsible.tsx` | sobra do template, sem uso: apagar |

Faltam no design system para essa migração: **`CampoTexto`** (o `TextField` atual) e ícones padronizados (hoje cada tela importa do `lucide-react-native` com a cor do tema). O `temaEscuro` já existe (2026-10-28) e serve às telas de formulário de fundo verde, se o redesign mantiver esse fundo.
