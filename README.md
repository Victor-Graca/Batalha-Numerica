# Batalha Numérica

Protótipo digital jogável e gerador de cartas físicas do jogo cooperativo **Batalha Numérica**, construído com **React + TypeScript + Vite**, seguindo as regras definidas em [`jogo_resumo.md`](./jogo_resumo.md).

Repositório oficial: [https://github.com/Victor-Graca/Batalha-Numerica](https://github.com/Victor-Graca/Batalha-Numerica)

---

## Sobre o Jogo

- **Modo:** Cooperativo para **3 ou 4 jogadores** (suporte a Passa-e-Joga com tela de privacidade e Modo Teste Rápido com mãos visíveis).
- **Objetivo:** Derrotar **3 seres mitológicos** de mitologias diferentes em ordem crescente de dificuldade:
  1. **Arauto** (sem resistências)
  2. **Guardião** (1 resistência)
  3. **Lendário** (2 resistências — dispara no máximo 1 por rodada, priorizando a mais forte, e cada resistência vale apenas uma vez)
- **Condição de Derrota:** O deck de números (65 cartas, sem reembaralhamento) acaba antes de derrotar os três inimigos — ou seja, se após um ataque algum jogador não puder comprar uma carta de número.
- **Formato Card Game (63×88mm):** Todas as peças (números, operadores, tesouros, monstros e verso oficial **Batalha Numérica**) são renderizadas como cartas no padrão físico Poker/TCG.
- **Mitologias no projeto:** Quatro mitologias completas compõem o catálogo oficial do jogo nos três níveis (**Mitologia Grega**, **Mitologia Brasileira**, **Mitologia Nórdica** e **Mitologia Egípcia** — 36 seres mitológicos no total, 9 por mitologia).

---

## Pré-requisitos

Para rodar o jogo web e exportar cartas em PNG:
- **Node.js** (versão 18 ou superior — recomendado v20+)
- **npm** (instalado automaticamente junto com o Node.js)
- **Chromium / Google Chrome** (usado em modo headless apenas pelo comando `npm run export:cards`)

Para rodar o script de conversão de imagens em pixel art (`pixelArt.py`):
- **Python 3.9+**
- **pip**

---

## Como Rodar o Jogo em `localhost`

1. **Clone o repositório** e entre na pasta do projeto:
   ```bash
   git clone https://github.com/Victor-Graca/Batalha-Numerica.git
   cd Batalha-Numerica
   ```

2. **Instale as dependências do projeto React + TypeScript:**
   ```bash
   npm install
   ```

3. **Inicie o servidor local de desenvolvimento:**
   ```bash
   npm run dev
   ```

4. Abra no navegador o endereço exibido no terminal (por padrão):
   ```text
   http://localhost:5173
   ```

### Outros comandos úteis

- **Executar testes automatizados das regras do jogo:**
  ```bash
  npm test
  ```
- **Exportar todas as cartas individuais em PNG (`cartas/`, proporção 63×88 — `756×1056 px`):**
  ```bash
  npm run export:cards
  ```
- **Gerar build de produção (com verificação TypeScript):**
  ```bash
  npm run build
  ```
- **Pré-visualizar o build de produção localmente:**
  ```bash
  npm run preview
  ```

---

## Como Instalar e Rodar o `pixelArt.py` (Python)

O script `pixelArt.py` converte automaticamente todas as imagens colocadas na pasta `personagens/` em versões pixel art (saída `640×512` em proporção `5:4`, `tamanho_pixel=2`, grade `320×256`, 56 cores com `MEDIANCUT`) e salva o resultado na pasta `personagens_pixel_art/`.

- **Suporte automático a imagens verticais:** quando a arte original está em formato retrato (como `3:4`), o script preserva o personagem inteiro sem cortar cabeça, armas ou asas, gerando uma extensão lateral orgânica do próprio cenário antes da pixelização.
- Os caminhos são resolvidos automaticamente em relação à pasta do projeto (funciona no Windows, Linux e macOS).

### 1. (Opcional, mas recomendado) Crie e ative um ambiente virtual

**Linux / macOS:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 2. Instale as dependências Python via `requirements.txt`

```bash
pip install -r requirements.txt
```
*(No Linux/macOS, caso `pip` não esteja mapeado, use `python3 -m pip install -r requirements.txt`.)*

### 3. Converta suas imagens

1. Coloque as imagens originais (`.png`, `.jpg`, `.jpeg`, `.webp` ou `.bmp`) dentro da pasta `personagens/`.
2. Execute o script:
   ```bash
   python3 pixelArt.py
   ```
   *(No Windows: `python pixelArt.py`)*
3. As pixel arts convertidas serão salvas automaticamente em `personagens_pixel_art/` no formato `.png`.

---

## Como Usar o Frame Reutilizável de Cartas e Adicionar suas Pixel Arts

O jogo possui um componente reutilizável dedicado para enquadrar qualquer pixel art de monstro como carta oficial:

- **Componente do Frame:** `src/components/cards/MonsterCardFrame.tsx` *(com medalhão de HP dividido em dois semicírculos vermelhos `3J` / `4J` nas cartas físicas e exportadas)*
- **Catálogo de Monstros e Histórias:** `src/data/monsters.ts`
- **Verso oficial das cartas ("Batalha Numérica"):** `src/components/cards/CardBack.tsx`

### Passo a passo para conectar uma nova arte ao jogo:

1. Gere a pixel art com o `pixelArt.py` (ela ficará em `personagens_pixel_art/meu_monstro.png`).
2. O servidor Vite já serve automaticamente qualquer arquivo de `personagens_pixel_art/` na URL `/personagens_pixel_art/<arquivo>.png`.
3. Em `src/data/monsters.ts`, cadastre ou edite o monstro desejado (nome, nível, mitologia, resistências, história mitológica em `lore`) e informe o caminho da imagem:
   ```ts
   {
     id: 'grega-criatura-exemplo',
     name: 'Nome do Ser',
     tier: 'criatura',
     mythologyId: 'mitologia-grega',
     mythologyName: 'Mitologia Grega',
     hpRange3Players: [80, 100],
     hpRange4Players: [150, 180],
     defaultResistances: [],
     lore: 'Descrição breve da história deste ser na mitologia.',
     imageSrc: '/personagens_pixel_art/meu_monstro.png',
     placeholderEmblem: 'I',
     mythologyAccent: '#38bdf8',
   }
   ```
4. Você também pode pré-visualizar qualquer imagem local dentro do frame sem editar código abrindo o botão **"Galeria & Testador de Frame"** diretamente na interface do jogo.
5. Para atualizar automaticamente as cartas individuais em PNG dentro de `cartas/`, execute `npm run export:cards`.

---

## Exportação de Cartas Individuais (`cartas/` — 63×88)

A pasta `cartas/` armazena todas as cartas do jogo em PNG de alta resolução (`756×1056 px`, proporção exata **63:88**, ~305 DPI) organizadas por categoria:

- `cartas/numeros/` — Cartas de número (`1` a `10`)
- `cartas/operadores/` — Operadores (`+`, `−`, `×`, `÷`)
- `cartas/tesouros/` — Números Grandes (`13` a `15`), Potenciação (`x²`) e Dobro (`×2`)
- `cartas/monstros/` — Cartas dos 36 seres mitológicos agrupadas por mitologia (`grega/`, `brasileira/`, `nordica/` e `egipcia/`)
- `cartas/verso/` — Verso oficial unificado **Batalha Numérica**

Sempre que novas artes ou ajustes visuais forem feitos, basta executar:
```bash
npm run export:cards
```

---

## Estrutura do Projeto

```text
Batalha-Numerica/
├── jogo_resumo.md               # Documento oficial de regras do jogo
├── jogo_resumo.txt              # Versão em texto puro das regras
├── pixelArt.py                  # Script Python para converter artes em pixel art (com ajuste de retrato)
├── requirements.txt             # Dependências Python (Pillow)
├── personagens/                 # Imagens originais de entrada para o pixelArt.py
├── personagens_pixel_art/       # Pixel arts geradas (servidas automaticamente pelo Vite)
├── cartas/                      # Cartas individuais exportadas em PNG (63×88 — 756×1056 px)
│   ├── numeros/
│   ├── operadores/
│   ├── tesouros/
│   ├── monstros/                # Subpastas por mitologia (grega/, brasileira/, nordica/, egipcia/)
│   └── verso/
├── scripts/
│   └── exportCards.mjs          # Exportador automatizado de cartas em PNG (63×88)
├── index.html                   # Entrada HTML da aplicação web
├── package.json                 # Scripts e dependências React + TypeScript
├── vite.config.ts               # Configuração do Vite + servidor para personagens_pixel_art/
└── src/
    ├── types/game.ts            # Tipagens TypeScript completas
    ├── data/monsters.ts         # Catálogo de seres mitológicos e histórias
    ├── engine/
    │   ├── expression.ts        # Avaliador seguro de expressões, parênteses e resistências
    │   ├── gameEngine.ts        # Regras completas da partida (decks, turnos, tesouros, fim)
    │   └── __tests__/           # Testes unitários das regras (Vitest)
    ├── components/
    │   ├── cards/               # CardBack, MonsterCardFrame, NumberCard, OperatorCard, TreasureCard
    │   ├── export/              # CardExportStage (palco de renderização 63×88 para exportação)
    │   ├── game/                # SetupScreen, SecretSelectionPanel, ExpressionBuilder, AttackResolutionPanel
    │   └── modals/              # RulesModal, CardGalleryModal
    ├── styles/theme.css         # Tema visual de card game "Batalha Numérica"
    ├── App.tsx                  # Orquestração da mesa e fluxo de fases
    └── main.tsx                 # Bootstrap React (modo jogo e modo exportação)
```
