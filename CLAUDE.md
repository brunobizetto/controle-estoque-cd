# Controle de Estoque CD Cajamar (LDM): como trabalhar neste app

## Como o Bruno gosta de trabalhar
- Respostas simples e diretas, em português.
- **Sempre mostrar uma prévia para teste antes de implementar** (página de demonstração tocável no celular).
- Economizar tokens. Antes de criar qualquer coisa, responder:
  1. Precisa existir?
  2. Já tem pronto no projeto? (veja os utilitários abaixo)
  3. A própria linguagem já resolve? (Intl, `<dialog>`, `:has`, variáveis CSS…)
- Tudo do Supabase é feito com ele acompanhando, no computador dele.

## Onde editar
- O `index.html` deste repositório é **gerado** pelo dashboard (Configurações → Publicar online). Nunca corrija só nele: a próxima publicação apaga.
- Edite as fontes: `site/menu.js`, `site/menu.css`, `site/efeitos.js`, `site/arsenal_ui.js`, `site/folgas.js`, `site/mecanico.js`, `site/mec_esqueleto.js`, `site/mec_rig.js`, `site_5s.js`, `site_sb.js`, `compartilhado\pq_deck.js`, `Supabase\supabase_setup.sql`, `sw.js`.
- Não editar à mão (gerados por Python): `MEC_MAOS`, `MEC_FERR_OK`, `MEC_IMG`, `ESQ_RIGS_DADOS`.

## Reaproveite antes de criar
- Formatação: `fInt`, `fPct`, `fPP`, `fK`, `fMoney`, `fData`, `mesLb`, `quando`, `mDiasUteis`.
- `esc()` em **todo** texto interpolado em HTML.
- Componentes: `mTitulo`, `mChip`, `mStat`, `mSeg`, `mBarra`, `mBdg`, `mTile`, `mDet`, `icm(nome,cor,px)`.
- Gráficos: `mDonut`, `mLinha`, `mColunas`, `mCurva`, `mPareto`; tooltip com `data-tip`.
- Janelas e avisos: `celPop`, `celBalao`, `mToast`, `efxTela`.
- Efeitos: `efxConquista`, `efxRecompensa`, `efxTransicao`, `efxCarregando`, `efxXP`.
- Sons: `celSom*`, `t5sSom`.
- Banco: `sbRpc`, `sbCifra`, `sbDecifra`, `sbId`.
- Preferências: `mPref`, `mPrefGrava`, `celTemaAplicar`.
- Cliques: um listener no `#appM` com `data-acao`. Módulo novo ganha prefixo próprio (como `t5s`, `sb`, `fg`).

## Regras de design (decididas em 19/12/2026)
### Marca
- Laranja LDM `#FE5000`, Azul LDM `#001A72`, branco. Tagline: "Lugar de quem faz".

### Cores: regra 60-30-10, nos dois temas
| Papel | Tema escuro (padrão) | Tema claro |
|---|---|---|
| 60% fundos | `--bg` `#1D1F2A`, `--surf` `#262833` | `#F4F6FB`, `#FFFFFF` |
| 30% secundária | cinzas `--tx2`/`--tx3`, bordas `--bd`, azul | mesmos papéis, versões escuras |
| 10% impacto | laranja | laranja (texto em `#C83812`) |

- **Laranja só para ação e marca:** botões principais, aba ativa. Nunca para status de dado.
- **Status de dado só com verde, vermelho e amarelo:**
  - `--good` = meta batida;
  - `--bad` = fora da meta;
  - `--warn` = atenção.
- **Nada de cor fixa** (hex direto) em texto, ícone ou fundo de status. Use as variáveis do tema, para o modo claro funcionar. Pendente de correção: `#FEBD01`, `#19B85D`, `#E5484D` e `#FE5000` como texto.
- Contraste mínimo de 4,5:1 para texto nos dois temas.
  - Branco sobre laranja (3,3:1) só em texto grande e em negrito.
  - O azul `#33488E` no escuro só serve de fundo com texto branco; como texto ou linha ele some.
- Escolher um papel único para cada azul: `#33488E` na interface, `#001A72` na marca.

### Estilo
- Visual estilo Duolingo:
  - borda de 2px `var(--bd)`;
  - raio de 14 a 18px;
  - "lábio" `box-shadow: 0 4px 0 var(--lip)`;
  - classe `.press` para o efeito de apertar.
- Fonte Arial com `tabular-nums`.
- Celular primeiro. Computador a partir de 900px, com menu lateral.
- Toda animação respeita `prefers-reduced-motion` (`reduzMov()` / `efxReduz()`).
- Alvos de toque com 44px ou mais.

### Animações: todas aprovadas em 19/12/2026 (prévia: https://claude.ai/artifact/2L4fUQ43UmqFdXxpWx9WpY)
- Número que gira (KPIs).
- **Troca de tema: GOTA D'ÁGUA e TINTA DERRAMADA, as duas aprovadas pelo Bruno em 19/12/2026.** Cada pessoa escolhe no Meu perfil ("Efeito da troca de tema"), com a gota como padrão; salvar com `mPref`/`mPrefGrava`. A onda fica só como registro, não implementar.
  - gota d'água, copiada da gravação do app Claude que o Bruno fez (19/12/2026): 1) começa no tema atual, **sem tela preta** (no vídeo havia, o Bruno pediu sem); 2) um pontinho surge onde a pessoa tocou; 3) ele cresce como um círculo de borda bem esfumaçada (máscara `radial-gradient` animada pela variável `@property --rg`) revelando o tema novo, com **balanço de membrana**: a página nova é empurrada a partir do ponto do toque (escala), inclina para o lado do toque (`perspective` + `rotateX/Y` + `skewX`) e volta balançando até parar (oscilação amortecida em ~1,3 s, só `transform`). Sem refração nem `backdrop-filter` aqui: no Chrome eles espelham a tela perto da borda; 4) a borda esfumaçada termina de passar por baixo, esmaecendo. Cerca de 1,2 s. Técnica: cópia da página por cima no tema novo, revelada sobre a página atual. Ao terminar, trocar o tema sem transição e só remover as camadas dois quadros depois. **Nada de `transition` no fundo do `body`**, senão a tela pisca com a cor do tema anterior;
  - tinta derramada: cópia da página por cima no tema novo, recortada por `clip-path: path()` com curva lisa (Catmull-Rom → Bézier, 28 pontos: sem pontas), 1,7 s com aceleração suave no começo e no fim, escorridos que descem com o peso e brilho de líquido na borda (SVG com traço claro fino em cima e sombra embaixo). Não usar `polygon`, que deixa a borda pontuda;
  - (não usar) onda: frente ondulada e desfocada (máscara SVG) que desce pela tela; o tema novo surge esmaecendo e o antigo some esmaecendo.
- **Interruptores liga/desliga iguais em todo o app:** a bolinha encolhe, estica até o outro lado e volta a crescer, como a aba deslizante.
- Certinho que se desenha (reaproveitar o do Treino 5S).
- Botão vira progresso ("Entrar", "Gerar PPTX").
- Segurar pra confirmar (ações destrutivas).
- **Aba deslizante elástica:** a seleção encolhe, estica até o alvo e volta a crescer ao chegar. Vale no segmentado e na barra de abas.
- Apagar que fecha.
- Texto que decifra (abertura do app).
- Carregar e revelar (skeleton nas áreas do banco).
- Menu que nasce do botão ☰.
- Arrastar pro lado (aprovar ou recusar folga).
- Carrossel com profundidade (medalhas).
- Busca que abre (equipe no Admin).
- **Descartadas:** botão ímã, coração líquido, fotos em leque, pilha de notificação, balão com peso. O botão elástico já existe.
- **Arrastar que levanta:** só volta se o painel montável de widgets entrar.

### Senha com porcas, na tela de login (em prévia desde 20/12/2026; código de referência em `previa/animacoes.html`, cartão "Senha com porcas")
- Só no login (Entrar), não em criar/trocar senha.
- Cada caractere vira uma **porca sextavada** (SVG com furo, `fill-rule: evenodd`), no lugar da bolinha.
- **Peso:** as porcas caem dentro da caixa da senha e o **fundo da própria caixa enverga** com elas (curva `(1+cos(πs))/2`, que sai lisa dos cantos arredondados), com mola amortecida e um tranco a cada porca que chega. Ao apagar, a caixa sobe.
- **Senha errada:** o fundo da caixa estica como estilingue e lança as porcas para fora, girando; depois "Senha incorreta. Tente de novo."
- **Senha certa:** a caixa some; as porcas saltam girando até o desenho do ✓; são **parafusadas** uma a uma (giram, apertam e dão um tranco); ficam verdes e se fundem numa **linha sólida de certo**. Botão: "Entrando…" e depois "Bem-vindo".
- Com `prefers-reduced-motion`, pula a animação.

### Ajustes finos aprovados (19/12/2026), com prévia na mesma página
- Altura dinâmica: abrir e fechar linhas expansíveis (`.m-det`) com `grid-template-rows: 0fr → 1fr`, não com `display:none`.
- Paletas e degradês em OKLCH: gerar as variantes do tema claro e os degradês (medalhas, login) com `oklch()` / `in oklch`.
- Troca com desfoque: ao trocar peças/posições/ciclo, o valor sai e entra com um blur leve.
- Borda com transparência: contorno `rgba` de 1px em fotos de perfil e imagens, para não "vazar" no fundo.
- Raio concêntrico: raio interno = raio externo − espaçamento, quando o espaço entre eles for pequeno (≤ 8px), como no segmentado e na pílula.
- Ícone no peso do texto: espessura do traço do `icm` proporcional ao tamanho (hoje é 2.2 fixo).
- Já existem no app: profundidade no escuro (o card é mais claro que o fundo) e pontas com máscara (`mask-image`).
- Descartado: mistura multiply, porque o app é escuro por padrão e o multiply só funciona em fundo claro.

### LGPD e ranking (rascunhos na prévia, para validar com o jurídico)
- Aviso no primeiro acesso ("Li e entendi"), tela "Seus dados" no Meu perfil e regras de uso.
- A definir:
  - encarregado de dados e contato;
  - prazo dos acessos (sugestão: 12 meses);
  - prazo das folgas (sugestão: 5 anos).
- **Ranking (decidido):** cada colaborador pode ocultar o próprio perfil no Meu perfil. Os colegas veem "Colega oculto" no lugar e o gestor vê todos.
