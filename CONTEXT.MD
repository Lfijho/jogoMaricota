# Namorada RPG — Documentação Completa de Desenvolvimento

> **Versão atual**: 2026-06-09 | **Total**: ~2.450 linhas em 19 arquivos | **Servidor**: `localhost:8080`

---

## Índice

1. [Visão Geral](#1-visão-geral)
2. [Stack Tecnológica](#2-stack-tecnológica)
3. [Estrutura de Diretórios](#3-estrutura-de-diretórios)
4. [Diagrama de Fluxo](#4-diagrama-de-fluxo)
5. [Arquivo por Arquivo](#5-arquivo-por-arquivo)
6. [Sistema de Assets (AssetGenerator)](#6-sistema-de-assets-assetgenerator)
7. [Mapa & Posicionamento](#7-mapa--posicionamento)
8. [Sistema de Cenas](#8-sistema-de-cenas)
9. [Sistema de Áudio](#9-sistema-de-áudio)
10. [Sistema de Input](#10-sistema-de-input)
11. [Sistema de Save](#11-sistema-de-save)
12. [Interiores — Design Detalhado](#12-interiores--design-detalhado)
13. [Histórico de Bugs e Soluções](#13-histórico-de-bugs-e-soluções)
14. [Como Editar](#14-como-editar)

---

## 1. Visão Geral

**Gênero**: Mini RPG narrativo 2D contemplativo em pixel art.

**História**: Mariana explora 8 locais de um centro urbano estilizado (Porto Alegre). Cada local tem uma interação única. Ao visitar todos, um botão especial aparece e leva à cena final com uma mensagem pessoal do Leandro.

**Personagem principal**: Mariana — pele clara, cabelo preto, óculos redondos. Sprite 12×16px estilo GBA.

**Inspirações visuais**: Pokémon Emerald, Zelda Minish Cap, Stardew Valley.

**Princípios**:
- Mapa pequeno e denso (60×40 tiles)
- Qualidade ambiental, não quantidade de conteúdo
- Zero assets externos — tudo gerado proceduralmente via Canvas API
- Áudio procedural via Web Audio API
- Interação minimalista: uma frase por local
- Sem combate, quests, inventário ou crafting

---

## 2. Stack Tecnológica

| Componente | Tecnologia |
|---|---|
| Motor de jogo | Phaser 3.80.1 (CDN) |
| Linguagem | JavaScript ES6 (ES Modules, sem build) |
| Assets visuais | Canvas API (2D context) — 100% procedural |
| Áudio | Web Audio API (osciladores, ruído, filtros) |
| Persistência | `localStorage` (key: `namorada_save`) |
| Servidor | `python3 -m http.server 8080` |
| Sem dependências | Nada além do CDN do Phaser |

**Configuração do jogo** (`src/main.js`):

```js
const config = {
    type: Phaser.AUTO,
    width: 480,       // 30 tiles visíveis
    height: 320,      // 20 tiles visíveis
    pixelArt: true,
    roundPixels: true,
    backgroundColor: '#0a0a14',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 } },
    },
    audio: { noAudio: true },  // Phaser não gerencia áudio (Web Audio API manual)
};
```

**Tamanho de tile**: 16px
**Mapa total**: 960×640px (60×40 tiles)
**Tela visível**: 480×320px — o jogador vê ~4.5 telas do mapa

---

## 3. Estrutura de Diretórios

```
/root/namorada/
├── index.html                    # HTML shell + CDN Phaser + CSS link
├── style.css                     # Centralização flexbox, pixel-art rendering
├── CONTEXT.md                    # Este arquivo
├── README.md                     # Documentação amigável
└── src/
    ├── main.js                   # Config Phaser + registro AudioManager/SaveManager
    │
    ├── config/
    │   ├── constants.js          # Dimensões, paleta GBA, constantes de tile
    │   └── locations.js          # 8 locais com coordenadas, textos, tipos
    │
    ├── entities/
    │   └── Player.js             # Sprite Mariana: 4 dir × 4 frames, física, animações
    │
    ├── scenes/
    │   ├── BootScene.js          # Geração de TODOS os assets via AssetGenerator
    │   ├── PreloadScene.js       # Tela "Dia dos namorados" + "carregando..."
    │   ├── MenuScene.js          # Tela título com estrelas, fade-in, música inicia
    │   ├── CityScene.js          # Mapa externo (60×40), colisões, botão final
    │   ├── InteriorScene.js      # Interiores (30×20 tiles = tela cheia)
    │   ├── UIScene.js            # Overlay: contador "N/8" no canto direito
    │   └── FinalScene.js         # Tela final com mensagem sequencial
    │
    ├── systems/
    │   ├── AudioManager.js       # Web Audio API: música lo-fi, passos, interação, ambiente
    │   ├── InputManager.js       # WASD/setas + joystick virtual mobile + botão interação
    │   ├── SaveManager.js        # localStorage: Set de IDs visitados
    │   └── TransitionManager.js  # Fade in/out (não usado atualmente)
    │
    ├── ui/
    │   └── InteractionBox.js     # Caixa de texto minimalista com fade, auto-fecha 2.5s
    │
    └── utils/
        └── AssetGenerator.js     # 699 linhas — gera TODAS as texturas do jogo
```

---

## 4. Diagrama de Fluxo

```
┌─────────────┐    ┌──────────────┐    ┌────────────┐
│  BootScene  │───▶│ PreloadScene │───▶│ MenuScene  │
│ (gera tudo) │    │ "Dia dos..." │    │ título+stars│
└─────────────┘    └──────────────┘    └─────┬──────┘
                                             │ ENTER/toque
                                      ┌──────▼──────┐
                                      │  CityScene  │◀──────────────────┐
                                      │  mapa 60×40 │                   │
                                      │  UIScene (n/8)│                 │
                                      └──┬───┬───┬──┘                  │
                              interação │   │   │ sai do interior      │
                              ┌─────────┘   │   └──────────────────────┘
                              ▼             │
                      ┌──────────────┐      │
                      │InteriorScene │      │ ENTER perto do ♥
                      │  30×20 tiles │      │
                      │  tela cheia  │      │
                      └──────────────┘      │
                                            ▼
                                     ┌─────────────┐
                                     │ FinalScene  │
                                     │ mensagem    │
                                     │ sequencial  │
                                     └─────────────┘
```

**DETALHE CRÍTICO**: `CityScene` e `InteriorScene` NUNCA rodam simultaneamente. CityScene faz `pause()` antes de `launch('InteriorScene')` e `resume()` quando InteriorScene é destruída. Isso evita race conditions no SceneManager.

---

## 5. Arquivo por Arquivo

### 5.1 `index.html`

```html
- Carrega Phaser 3.80.1 via CDN (jsdelivr)
- <div id="game-container">  → Phaser injeta <canvas> aqui
- <div id="orientation-warning"> → aviso "Gire o dispositivo" em portrait mobile
- <script type="module" src="src/main.js">
- CSS link: style.css
```

### 5.2 `style.css`

```css
- body: flexbox centralizado (justify-content + align-items: center)
- #game-container: transform: translateX(-2%) → ajuste fino pra esquerda
- canvas: image-rendering: pixelated + crisp-edges (qualidade pixel art)
- @media portrait: exibe #orientation-warning (bloqueia jogo em retrato no mobile)
```

### 5.3 `src/main.js`

```js
- Cria AudioManager (global, antes do jogo)
- Cria SaveManager, carrega do localStorage
- Config do Phaser (ver seção 2)
- Registra no game.registry: 'audioManager', 'saveManager'
- Listener 'click' para desbloquear AudioContext (política de autoplay)
```

### 5.4 `src/config/constants.js`

```js
Constantes principais:
- TILE_SIZE: 16
- GAME_WIDTH: 480, GAME_HEIGHT: 320
- MAP_WIDTH: 960, MAP_HEIGHT: 640
- MAP_COLS: 60, MAP_ROWS: 40
- PLAYER_SPEED: 80 px/s
- CAMERA_LERP: 0.08 (suavidade do follow)
- INTERACTION_DURATION: 2500ms (tempo que a caixa de texto fica visível)

Paleta de cores completa (PALETTE): 30+ cores organizadas por categoria
(buildingDark, sidewalk, road, windowWarm, vegetation, highlight, playerSkin, etc.)

Índices de tile (SOIL=0, SIDEWALK=1, ..., CHAIR=18) — LEGACY, não mais usados
```

### 5.5 `src/config/locations.js`

```js
8 locais como objetos com:
- id: string única
- name: nome exibido (ex: "Puppi Baggio")
- text: texto da interação externa
- enterable: true (todos são entráveis)
- interiorType: 'restaurant' | 'university' | 'card_shop' | 'street_corner' | 'pier'
- interiorMessage: string ou null (ex: UFRGS tem mensagem especial)
- mapX, mapY: coordenadas no mapa (centro do prédio, em tiles)
- width, height: tamanho do prédio (tiles)

Lista completa na seção 7.
```

### 5.6 `src/entities/Player.js`

```js
Classe Player:
- sprite: Phaser.Physics.Arcade.Sprite (12×16px, hitbox 10×12)
- velocidade: 80px/s
- Animações: player_walk_down, _left, _right, _up (4 frames cada, 8fps)
- move(dx, dy): direção normalizada → setVelocity → play animação
- setIdle(): para animação, mostra frame 0 da direção atual
- getTilePosition(): converte posição em coordenadas de tile (para detecção de proximidade)
- Passos: AudioManager.playStep() a cada ~250ms durante movimento
```

### 5.7 `src/scenes/BootScene.js`

```js
- Exibe "gerando..." centralizado
- 100ms delay → instancia AssetGenerator → generateAll()
- Transita para PreloadScene
```

### 5.8 `src/scenes/PreloadScene.js`

```js
- Fundo escuro
- "Dia dos namorados" (18px, #e8a87c) com fade-in
- "carregando..." (10px, #6e6e8a) com fade-in
- Após 1200ms → MenuScene
```

### 5.9 `src/scenes/MenuScene.js`

```js
- Inicializa AudioManager (cria AudioContext, conecta nós)
- 20 estrelas (2×2px) com alpha pulsante aleatório
- "Dia dos namorados" (20px) + "uma pequena história" (10px)
- "pressione ENTER ou toque" piscando
- ENTER/ESPAÇO/toque → fadeOut → camerafadeoutcomplete → CityScene
  ⚠️ ESTE PADRÃO (camerafadeoutcomplete) é o ÚNICO que funciona para transições!
- Inicia música lo-fi + som ambiente
```

### 5.10 `src/scenes/CityScene.js` (181 linhas)

**Estrutura:**
```js
create():
  - Referências: saveManager, audioManager
  - InteractionBox (caixa de texto)
  - colliders: StaticGroup (todos os prédios)
  - buildMap() → canvas 960×640 com grama + ruas
  - placeBuildings() → sprites das fachadas + colisões
  - placeDecorations() → 30+ itens decorativos
  - createPlayer() → Mariana no centro (30,26)
  - setupCamera() → follow com lerp, deadzone 60×30
  - setupInput() → ENTER, SPACE, pointerdown → onInteract()
  - createFinalButton() → círculo pulsante + "♥" em (24,16)
  - launch('UIScene') → overlay rodando em paralelo
  - events.on('resume') → limpa InteriorScene, verifica hasVisitedAll()

update():
  - Apenas move o player (inputManager.getDirection())
  - NÃO faz interação aqui (evita race condition)

onInteract():
  1. Verifica se perto do botão final (dist < TILE_SIZE*2.5) → goToFinal()
  2. Verifica se perto de algum local → handleInteraction()

goToFinal():
  - Flag _gone (evita dupla chamada)
  - fadeOut → camerafadeoutcomplete → scene.start('FinalScene')
  ⚠️ SEMPRE usa camerafadeoutcomplete, NUNCA chama scene.start() direto

handleInteraction(id):
  - Mark visita no SaveManager
  - Toca som de interação
  - Mostra InteractionBox com o texto do local
  - delayedCall(600) → pause() + launch('InteriorScene')

Posição do botão final: (24, 16) tiles
  - Verificado: área de grama entre Roister (12-17, 8-12) e UFRGS (27-33, 20-24)
```

### 5.11 `src/scenes/InteriorScene.js` (332 linhas)

**Estrutura:**
```js
init(data): recebe locationId, returnX, returnY

create():
  - Cria chão (tileSprite com textura específica)
  - Cria paredes (StaticGroup + sprites visuais)
  - addDetails() → switch por interiorType E loc.id
  - Cria player, câmera, input
  - Porta no topo (colunas centrais abertas)

update():
  - Move player
  - Anima água (se pier: tilePositionX)
  - Verifica interação → se perto da porta → exitInterior()

exitInterior():
  - NUNCA chama próprio stop() (causa corrupção)
  - Pega referência da CityScene
  - Reposiciona player da CityScene
  - Dá resume na CityScene
  - A CityScene limpa esta cena no seu resume handler

Detalhes dos interiores: ver seção 12.
```

### 5.12 `src/scenes/UIScene.js`

```js
- Roda em paralelo com CityScene (scene.launch)
- Fundo transparente
- Texto "N/8" no canto superior direito (470, 6)
- Atualiza a cada frame (updateCounter)
- ScrollFactor 0 → fixo na tela, não segue câmera
```

### 5.13 `src/scenes/FinalScene.js`

```js
create():
  - Para música
  - Fundo #0a0a14
  - Mensagem sequencial com fade-in (uma linha por vez, ~2s entre linhas)
  - Linhas definidas no array 'lines' no início do create()
  - "pressione ENTER para recomeçar" piscando no final
  - ENTER/ESPAÇO/toque → reset save → fadeOut → CityScene

Para editar a mensagem: altere o array 'lines' (linhas 13-26)
```

### 5.14 `src/systems/SaveManager.js`

```js
- visited: Set<string> — IDs dos locais visitados
- load(): carrega do localStorage
- save(): persiste no localStorage
- markVisited(id): adiciona ao Set, salva, retorna true se era novo
- hasVisitedAll(): verifica se todos os 8 locais foram visitados
- getCount(), getTotal(): N e 8 para a UI
- reset(): limpa Set e localStorage
```

### 5.15 `src/systems/AudioManager.js`

```js
Canais de áudio (todos conectados ao masterGain → destination):
- musicGain (0.4): música lo-fi pentatônica
- sfxGain (0.5): passos, interação, porta
- ambientGain (0.15): vento + zumbido de cidade
- masterGain (0.3): controle global

Música: oscilador senoidal, escala pentatônica, ~72 BPM, padrão de 16 notas
Passos: ruído branco → lowpass 500Hz → envelope 50ms (cooldown 250ms)
Interação: 3 tons ascendentes (C5, E5, G5) com fade
Porta: ruído branco → bandpass 200Hz → 200ms
Vento: ruído rosa (filtro com 3 pólos) → lowpass 200Hz com LFO
Cidade: oscilador 80Hz com LFO de amplitude
```

### 5.16 `src/systems/InputManager.js`

```js
Teclado: WASD, setas, ENTER, SPACE → addKey
Mobile (detectado via device.os.desktop === false):
  - Joystick virtual: círculo esquerdo (60, 260), thumb segue pointer
  - Botão interação: círculo direito (420, 260), texto "●"

getDirection(): normalizado, prioriza teclado, fallback joystick
isInteracting(): JustDown de ENTER/SPACE ou touch no botão direito
```

### 5.17 `src/systems/TransitionManager.js`

```js
LEGACY — atualmente NÃO usado. As transições usam fadeOut/fadeIn direto
da câmera ou eventos camerafadeoutcomplete.

Cria retângulo preto overlay, tween de alpha.
Mantido para referência.
```

### 5.18 `src/ui/InteractionBox.js`

```js
show(text):
  - Cria container (fixo na câmera, depth 200)
  - Fundo preto semi-transparente com borda dupla
  - Texto monospace 12px, centralizado
  - Fade-in 300ms → auto-hide após 2500ms

hide(): fade-out 400ms → destroy
hideImmediate(): destroy direto
isShowing(): flag booleana (evita múltiplas interações simultâneas)
```

---

## 6. Sistema de Assets (AssetGenerator)

O `AssetGenerator.js` (699 linhas) gera **todas** as texturas do jogo programaticamente via Canvas 2D API. Nenhum arquivo de imagem externo é usado.

### 6.1 Texturas geradas

**Tiles (16×16px cada):**
| Key | Descrição | Cores |
|---|---|---|
| `tile_grass` | Grama com detalhes | #2d5a27, #3a7a33 |
| `tile_sidewalk` | Calçada com linhas | #5c5c7a, #6e6e8a |
| `tile_road` | Asfalto | #3a3a4a |
| `tile_road_line` | Faixa de rua | #5a5a6a |
| `tile_wall` | Parede de tijolos | #2d2d44, #3a3a55 |
| `tile_building` | Parede de prédio | #2d2d44, #3a3a55 |
| `tile_roof` | Telhado | #252540 |
| `tile_door` | Porta de madeira | #6b4226, #ffd700 |
| `tile_window` | Janela iluminada | #ffaa00, #ffd700 |
| `tile_wood_floor` | Piso de madeira | #6b4a30, #7a5a3a |
| `tile_tile_floor` | Piso cerâmico | #4a4a5a |
| `tile_counter` | Balcão | #5a4a3a, #7a6a5a |
| `tile_table` | Mesa | #6b4a30 |
| `tile_chair` | Cadeira | #6b4a30 |
| `tile_water` | Água com ondulações | #2a3a5c, #3a4a7c |

**Player (spritesheet 48×64px):**
- 4 direções (down, left, right, up) × 4 frames cada
- Cada frame: 12×16px
- Pele clara, cabelo preto, camisa azul, calça escura, óculos redondos

**Prédios (fachadas):**
| Key | Tamanho | Descrição |
|---|---|---|
| `bldg_roister` | 80×64 | Restaurante com janelas quentes, porta central |
| `bldg_mesa_poa` | 64×64 | Bar escuro, janelas âmbar |
| `bldg_puppi` | 48×48 | Loja com vitrine dourada |
| `bldg_garibaldi` | 64×48 | Esquina com janelas, placa |
| `bldg_troca_fig` | 48×48 | Stand com duas cores |
| `bldg_ufrgs` | 96×80 | Prédio institucional, janelas em fileira |
| `bldg_asiana` | 64×64 | Restaurante com lanternas nos cantos |
| `bldg_rua_iluminada` | 96×32 | Água azul + ponte de madeira (Pontal) |

**Decorações:**
| Key | Tamanho | Uso |
|---|---|---|
| `lamp_post` | 8×24 | Poste de luz com glow amarelo |
| `bench` | 16×8 | Banco de madeira |
| `tree_small` | 16×20 | Árvore com tronco e copa |
| `sign` | 8×12 | Placa de rua |
| `table_small` | 16×10 | Mesa externa |
| `bike` | 16×12 | Bicicleta |
| `flower_pot` | 8×8 | Vaso de flor |

**Pessoas:**
| Key | Descrição |
|---|---|
| `person1` | Pele clara, cabelo preto, camisa azul |
| `person2` | Pele morena, cabelo castanho, camisa vermelha |
| `person3` | Pele morena escura, cabelo marrom, camisa verde |
| `person4` | Pele clara, cabelo preto, camisa amarela |

**Itens temáticos:**
| Key | Tamanho | Uso |
|---|---|---|
| `flag_banner` | 6×16 | Bandeira listrada (Asiana) |
| `statue` | 8×12 | Estátua de pedra (Asiana) |
| `lantern_asian` | 8×10 | Lanterna vermelha (Asiana) |
| `checkered_italian` | 16×16 | Piso xadrez (Puppi) |
| `wine_bottle` | 6×10 | Garrafa de vinho (Puppi) |
| `candle` | 4×8 | Vela com chama (Mesa POA) |
| `waitress` | 12×18 | Garçonete com bandeja (Mesa POA) |
| `pot` | 10×10 | Panela de ferro (Asiana) |
| `fire` | 6×8 | Labareda de fogo (Asiana) |
| `fishing_rod` | 24×4 | Vara de pesca (Pontal) |

---

## 7. Mapa & Posicionamento

### 7.1 Dimensões
- Mapa: 960×640px = 60×40 tiles de 16px
- Tela visível: 480×320px = 30×20 tiles
- O jogador vê aproximadamente 1/4 do mapa a qualquer momento
- Câmera segue o player com lerp 0.08 + deadzone 60×30

### 7.2 Coordenadas dos locais

```
        Roister(14,10)         Mesa POA(42,10)
              \                     /
               \                   /
                \                 /
     Garibaldi(10,18)──UFRGS(30,22)──Puppi(48,18)
                    \           /
                     \         /
                      \       /
              Asiana(16,28)  Troca(42,28)
                       \     /
                        \   /
                    Pontal(30,35)
```

| ID | Nome | X | Y | W | H | Área coberta |
|---|---|---|---|---|---|---|
| roister | Roister | 14 | 10 | 5 | 4 | 12-17, 8-12 |
| mesa_poa | Mesa POA | 42 | 10 | 4 | 4 | 40-44, 8-12 |
| puppi | Puppi Baggio | 48 | 18 | 3 | 3 | 47-49, 17-19 |
| garibaldi | Garibaldi/Serra | 10 | 18 | 4 | 3 | 8-12, 17-19 |
| troca_fig | Troca Figurinhas | 42 | 28 | 3 | 3 | 41-43, 27-29 |
| ufrgs | UFRGS RP | 30 | 22 | 6 | 5 | 27-33, 20-24 |
| asiana | Asiana | 16 | 28 | 4 | 4 | 14-18, 26-30 |
| rua_iluminada | Pontal | 30 | 35 | 8 | 3 | 26-34, 34-37 |

### 7.3 Botão final
- Posição: **(24, 16)** tiles = 384×256 px
- Verificação: NÃO está sobre nenhum prédio
  - Roister: y=8-12 (passa longe)
  - UFRGS: y=20-24 (passa longe)
  - Está na grama entre Roister e UFRGS, área segura
- Aparência: círculo laranja pulsante + "♥"

### 7.4 Ruas (edges)
As ruas conectam os locais formando um layout orgânico. As edges usadas no `buildMap()`:

```
[14,10 → 10,18]    Roister → Garibaldi
[42,10 → 48,18]    Mesa POA → Puppi
[10,18 → 16,28]    Garibaldi → Asiana
[48,18 → 42,28]    Puppi → Troca Fig.
[10,18 → 30,22]    Garibaldi → UFRGS
[30,22 → 48,18]    UFRGS → Puppi
[16,28 → 30,35]    Asiana → Pontal
[42,28 → 30,35]    Troca Fig. → Pontal
[30,35 → 30,22]    Pontal → UFRGS
```

Raio da rua: 1 tile de asfalto + 2 tiles de calçada (total 3 tiles de cada lado).

---

## 8. Sistema de Cenas

### 8.1 Ordem de inicialização
```
scene: [BootScene, PreloadScene, MenuScene, CityScene, InteriorScene, UIScene, FinalScene]
```
As cenas são registradas no array de scenes do Phaser. CityScene e UIScene rodam em paralelo (UIScene é lançada via `scene.launch`). InteriorScene é lançada sob demanda.

### 8.2 Transições entre cenas
**REGRA DE OURO**: `scene.start()` NUNCA dentro de `update()`. SEMPRE usar `camerafadeoutcomplete` como callback.

```js
// PADRÃO CORRETO (usado em MenuScene, CityScene, FinalScene)
this.cameras.main.fadeOut(800, 0, 0, 0);
this.cameras.main.once('camerafadeoutcomplete', () => {
    this.scene.start('ProximaCena');
});
```

```js
// PADRÃO CORRETO para cenas paralelas (CityScene + InteriorScene)
// CityScene:
this.scene.pause();
this.scene.launch('InteriorScene', { ...dados });

// InteriorScene (ao sair):
this.scene.stop();
const city = this.scene.get('CityScene');
city.scene.resume();
```

### 8.3 Ciclo de vida CityScene ↔ InteriorScene
1. Jogador aperta ENTER perto de local entrável
2. `handleInteraction()` → `delayedCall(600)` → `scene.pause()` + `scene.launch('InteriorScene')`
3. InteriorScene cria seu próprio mundo (30×20 tiles)
4. Jogador anda até a porta (topo) e aperta ENTER
5. `exitInterior()` → repoiciona player da CityScene → `scene.resume('CityScene')`
6. Resume handler da CityScene → `scene.stop('InteriorScene')` → verifica `hasVisitedAll()`

---

## 9. Sistema de Áudio

### 9.1 Arquitetura
O Phaser tem `audio: { noAudio: true }` — todo áudio é gerenciado manualmente via Web Audio API.

**Cadeia de áudio:**
```
Oscilador/Ruído → Gain (efeito) → Bus Gain → Master Gain → Destination
```

**Buses:**
- `musicGain` (0.4): música lo-fi
- `sfxGain` (0.5): efeitos sonoros
- `ambientGain` (0.15): som ambiente
- `masterGain` (0.3): controle global

### 9.2 Música
- Escala pentatônica: [C4, D4, E4, G4, A4, C5, D5, E5]
- Padrão de 16 notas com repetição
- ~72 BPM (~833ms por nota)
- Oscilador senoidal com envelope de ataque/release
- Notas graves aleatórias a cada 4 batidas (baixo)
- Para quando FinalScene inicia

### 9.3 Efeitos
- **Passos**: ruído branco → lowpass 500Hz → 50ms → cooldown 250ms
- **Interação**: 3 osciladores senoidais (C5, E5, G5) com 80ms de intervalo
- **Porta**: ruído branco → bandpass 200Hz → 200ms

### 9.4 Ambiente
- **Vento**: ruído rosa (filtro de 3 pólos) → lowpass 200Hz modulado por LFO
- **Cidade**: oscilador 80Hz com LFO de amplitude
- Ambos tocam em loop contínuo

### 9.5 Autoplay
O AudioContext só é criado após o primeiro clique (política do navegador). O listener em `main.js` chama `audioManager.ctx.resume()`.

---

## 10. Sistema de Input

### 10.1 Teclado
- Movimento: W/A/S/D ou setas direcionais
- Interação: ENTER ou ESPAÇO

### 10.2 Mobile
Detectado via `!scene.sys.game.device.os.desktop`

- **Joystick virtual**: círculo (60, 260), raio 30px — arrasta thumb dentro
- **Botão interação**: círculo (420, 260), raio 22px — texto "●"
- Ambos com `setScrollFactor(0)` — fixos na tela
- Touch events: pointerdown ativa, pointermove atualiza joystick, pointerup desativa

### 10.3 Normalização
`getDirection()` retorna `{x, y}` normalizado. Prioriza teclado, fallback joystick virtual.

---

## 11. Sistema de Save

### 11.1 Formato
```json
{
    "visited": ["roister", "mesa_poa", "puppi", ...]
}
```
Armazenado em `localStorage` com chave `namorada_save`.

### 11.2 API
- `load()`: carrega do localStorage ao iniciar o jogo
- `markVisited(id)`: adiciona ao Set, salva, retorna true se novo
- `hasVisitedAll()`: true quando todos os 8 IDs estão no Set
- `getCount()`: quantidade de locais visitados (para UI "N/8")
- `reset()`: limpa tudo (chamado ao recomeçar na FinalScene)

### 11.3 Persistência
Salva automaticamente a cada `markVisited()`. Recarregar a página mantém o progresso. Para resetar manualmente: `localStorage.removeItem('namorada_save')` no console.

---

## 12. Interiores — Design Detalhado

Cada interior ocupa **tela cheia** (30×20 tiles = 480×320px). A porta fica no **topo** (3 colunas centrais abertas). O jogador spawna na **base**.

### 12.1 Roister (restaurant)
- Piso: madeira
- Balcão: linha completa no topo
- Mesas: 12 mesas com 2 cadeiras cada
- Layout: 5 colunas × 3 fileiras

### 12.2 Mesa POA (restaurant)
- **Ambiente escuro**: overlay preto com alpha 0.4
- Piso: madeira
- Balcão: linha completa
- Mesas: 12 mesas com velas
- **Garçonete** com balão de fala: "Seu cosmopolitan, moça!"

### 12.3 Puppi Baggio (restaurant)
- Piso: xadrez italiano (vermelho/creme) com alpha 0.3
- Balcão: linha completa
- Mesas: 12 mesas
- **Garrafas de vinho** no balcão (4 unidades)

### 12.4 Asiana (restaurant)
- Piso: madeira
- Balcão com **panelas e fogo animado** (6 estações, labaredas tremem)
- Mesas: 12 mesas
- **Bandeiras** nos cantos (4 unidades)
- **Lanternas asiáticas** penduradas (3 unidades)
- **Estátuas** na base (2 unidades)

### 12.5 UFRGS RP (university)
- Piso: cerâmica
- Mesas: 11 mesas (3 fileiras) estilo sala de aula
- **Mensagem na parede**: "Tenho muito orgulho dessa sua conquista!"
  - Posição: centro horizontal, TILE_SIZE*5+2 vertical
  - Fonte: 10px, cor #e8a87c

### 12.6 Troca de Figurinhas (card_shop)
- Piso: cerâmica
- Mesas: 5 mesas com pessoas ao redor
- **10 pessoas animadas** (movimento sutil aleatório)
- 4 tipos de pessoa (person1-4) distribuídos nas mesas

### 12.7 Garibaldi / Serra (street_corner)
- Piso: grama
- **Trilhos de trem**: 4 colunas de asfalto vertical (2 de cada lado)
- Linha de trem horizontal (tile_wall escala 0.5) + dormentes
- **Trem animado**: retângulo azul (48×14px) + corpo (44×8px)
  - Atravessa da esquerda (−32) até direita (mw+32) em 6 segundos, loop infinito
- 4 árvores, 2 postes, 2 bancos, placa de rua

### 12.8 Pontal (pier)
- Água animada: dois tileSprites nas laterais (15% de largura cada)
  - `tilePositionX += 0.3` (esquerda) e `-= 0.3` (direita) por frame
- Ponte de madeira: piso cobrindo 70% central, todas as fileiras
- Grades: tile_wall no topo (y=4) e base (y=mh-4) da ponte
- **3 bancos** com pessoas sentadas (2 por banco)
- **2 pescadores**: na beirada da ponte com varas inclinadas
- Postes de luz na entrada da ponte
- Texto "Pontal" centralizado

---

## 13. Histórico de Bugs e Soluções

### Bug #1: FinalScene não disparava (8/8)
**Sintoma**: Visitar todos os 8 locais não acionava a cena final.
**Causa**: O check `hasVisitedAll()` só rodava no `handleInteraction()` de locais **não-entráveis**. Locais entráveis marcavam a visita e entravam no interior sem verificar.
**Solução**: Adicionado check no `resume` da CityScene — quando o jogador sai de qualquer interior, verifica se todos foram visitados.

### Bug #2: Travamento ao sair do interior
**Sintoma**: Jogador ficava preso, tela escura, sem conseguir andar.
**Causa**: `this.scene.stop()` dentro da própria InteriorScene corrompia o SceneManager. A cena era destruída antes de terminar de processar o callback.
**Solução**: A InteriorScene NUNCA chama seu próprio `stop()`. Ela apenas faz `city.scene.resume()`. A CityScene limpa a InteriorScene (`scene.stop('InteriorScene')`) dentro do seu `resume` handler.

### Bug #3: Race condition no update() + scene.start()
**Sintoma**: Ao apertar ENTER no último local, o jogo travava completamente.
**Causa**: `scene.start()` chamado durante o `update()` corrompe o ciclo de vida do Phaser.
**Solução**: Interação movida para evento de teclado (`keyboard.on('keydown-ENTER')`). Transição usa `camerafadeoutcomplete` como callback, nunca `scene.start()` direto no update.

### Bug #4: Botão final sobreposto a prédios
**Sintoma**: Botão ♥ estava dentro da UFRGS (posição 30,22 → movido pra 30,23 → ainda dentro).
**Histórico de posições do botão**:
1. (30, 23) → dentro da UFRGS
2. (17, 30) → dentro da Asiana
3. **(24, 16)** → **posição correta** — grama entre Roister e UFRGS
**Solução**: Verificação manual de todas as áreas de colisão antes de posicionar.

### Bug #5: Tela escura na FinalScene
**Sintoma**: fadeOut escurecia a tela e nada aparecia depois.
**Causa**: `scene.stop('UIScene')` antes de `scene.start('FinalScene')` conflitava com o SceneManager.
**Solução**: Removido `stop('UIScene')`. O `scene.start()` já limpa todas as cenas automaticamente.

### Bug #6: Canvas desalinhado
**Sintoma**: Jogo colado na direita.
**Causa**: `max-width/max-height` no CSS do canvas conflitava com o `Scale.FIT` do Phaser.
**Solução**: Removidos max-width/max-height. Adicionado `transform: translateX(-2%)` no `#game-container`.

### Bug #7: Overlap de porta não detectava
**Sintoma**: Jogador não conseguia sair do interior mesmo estando na porta.
**Causa**: `physics.add.overlap()` tem timing impreciso — o callback pode não disparar no mesmo frame.
**Solução**: Substituído por `Phaser.Math.Distance.Between()` — distância euclidiana direta, verificada a cada frame.

---

## 14. Como Editar

### 14.1 Mensagem final
Editar `src/scenes/FinalScene.js`, array `lines` (linhas 13-26):
```js
const lines = [
    { t: 'Meu amor!,', y: -40, c: '#e8d5c0', s: '12px' },
    { t: 'cada lugar desta jornada', y: -15, c: '#e8d5c0', s: '10px' },
    // ... adicione/modifique linhas aqui
];
```
- `t`: texto
- `y`: posição vertical relativa ao centro
- `c`: cor (hex)
- `s`: tamanho da fonte

### 14.2 Textos dos locais
Editar `src/config/locations.js`:
```js
roister: {
    text: 'Roister',           // texto da interação externa
    interiorMessage: null,     // mensagem especial no interior (ou null)
}
```

### 14.3 Título do jogo
Editar `src/scenes/MenuScene.js` e `src/scenes/PreloadScene.js`:
```js
'Dia dos namorados'  // string do título
```

### 14.4 Detalhes dos interiores
Editar `src/scenes/InteriorScene.js`, método `addDetails()`.

### 14.5 Novos assets
Editar `src/utils/AssetGenerator.js`:
- Adicionar chamada em `generateAll()`
- Criar método com `makeTileTexture()` ou `this.scene.textures.addCanvas()`

### 14.6 Resetar save
No console do navegador (F12):
```js
localStorage.removeItem('namorada_save')
```

### 14.7 Servidor
```bash
# Iniciar
cd /root/namorada && python3 -m http.server 8080

# Parar
fuser -k 8080/tcp

# Reiniciar
fuser -k 8080/tcp 2>/dev/null; sleep 1; cd /root/namorada && python3 -m http.server 8080
```

---

**Fim da documentação. Projeto concluído com suces
