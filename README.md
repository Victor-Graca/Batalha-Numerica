# Batalha Numérica

Protótipo digital jogável do jogo de cartas cooperativo **Batalha Numérica**, construído com **React + TypeScript + Vite**, seguindo estritamente as regras definidas em [`jogo_resumo.md`](./jogo_resumo.md).

---

## Sobre o Jogo

- **Modo:** Cooperativo para **3 ou 4 jogadores** (suporte a Passa-e-Joga com tela de privacidade e Modo Teste Rápido com mãos visíveis).
- **Objetivo:** Derrotar **3 seres mitológicos** de mitologias diferentes em ordem crescente de dificuldade:
  1. **Criatura** (sem resistências)
  2. **Guardião** (1 resistência)
  3. **Entidade Lendária** (2 resistências — dispara no máximo 1 por rodada, priorizando a mais forte, e cada resistência vale apenas uma vez)
- **Condição de Derrota:** O deck de números (65 cartas, sem reembaralhamento) acaba antes de derrotar os três inimigos — ou seja, se após um ataque algum jogador não puder comprar uma carta de número.
- **Formato Card Game:** Todas as peças (números, operadores, tesouros, monstros e verso unificado **Batalha Numérica**) são renderizadas como cartas. As mitologias, artes e histórias estão em formato **placeholder** pronto para substituição.

---

## Pré-requisitos

Para rodar o jogo web:
- **Node.js** (versão 18 ou superior — recomendado v20+)
- **npm** (instalado automaticamente junto com o Node.js)

Para rodar o script de conversão de imagens em pixel art (`pixelArt.py`):
- **Python 3.9+**
- **pip**

---

## Como Rodar o Jogo em `localhost`

1. **Clone o repositório** e entre na pasta do projeto:
   ```bash
   git clone https://github.com/vinestros/jogo_batalhaNumerica_accs/
   cd jogo_batalhaNumerica_accs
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
   ```
   http://localhost:5173
   ```

### Outros comandos úteis

- **Executar testes automatizados das regras do jogo:**
  ```bash
  npm test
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

O script `pixelArt.py` converte automaticamente todas as imagens colocadas na pasta `personagens/` em versões pixel art e salva o resultado na pasta `personagens_pixel_art/`. Os caminhos são resolvidos automaticamente em relação à pasta do projeto (funciona no Windows, Linux e macOS).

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

- **Componente do Frame:** `src/components/cards/MonsterCardFrame.tsx`
- **Catálogo de Monstros e Histórias (Placeholders):** `src/data/monsters.ts`
- **Verso oficial das cartas ("Batalha Numérica"):** `src/components/cards/CardBack.tsx`

### Passo a passo para conectar uma nova arte ao jogo:

1. Gere a pixel art com o `pixelArt.py` (ela ficará em `personagens_pixel_art/meu_monstro.png`).
2. O servidor Vite já serve automaticamente qualquer arquivo de `personagens_pixel_art/` na URL `/personagens_pixel_art/<arquivo>.png`.
3. Em `src/data/monsters.ts`, edite o monstro desejado (nome, mitologia, resistências, história mitológica em `lore`) e informe o caminho da imagem:
   ```ts
   {
     id: 'mito-a-criatura',
     name: 'Nome do Ser',
     tier: 'criatura',
     mythologyId: 'grega',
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

---

## Impressão Física das Cartas (Print-and-Play A4 — 63×88mm)

Todas as cartas do projeto (números, operadores, tesouros, monstros e verso oficial **Batalha Numérica**) seguem o mesmo padrão físico de cartas **63mm × 88mm** (tamanho Poker/TCG, compatível com sleeves padrão), organizadas em grades **3×3 (9 cartas por folha A4)**.

Para imprimir ou exportar em PDF:
1. Rode o jogo (`npm run dev`) e clique em **"Imprimir Cartas (A4 63×88mm)"** (na tela inicial ou na barra superior).
2. Escolha o conjunto desejado:
   - **Deck de Números Completo (65 cartas)** na distribuição oficial em sino
   - **Deck de Operadores (16 cartas — 4 de cada)**
   - **Tesouros (Números Grandes 12–15 e Potenciação x²)**
   - **Seres Mitológicos** (com as faixas de HP para 3 e 4 jogadores)
   - **Folha de Versos (9 por folha A4)** para impressão frente e verso
3. Ative ou desative o **Modo Economia de Tinta** (fundo claro para impressoras domésticas) e as **Guias de Corte**.
4. Clique em **"Imprimir / Salvar PDF (A4)"** e configure na caixa de impressão do navegador:
   - **Tamanho do papel:** A4 (Retrato)
   - **Escala:** `100%` (sem ajustar à página, para manter exatamente `63×88mm`)
   - **Gráficos de segundo plano:** ativado

---

## Estrutura do Projeto

```text
jogo_batalhaNumerica_accs/
├── jogo_resumo.md               # Documento oficial de regras do jogo
├── jogo_resumo.txt              # Versão em texto puro das regras
├── pixelArt.py                  # Script Python para converter artes em pixel art
├── requirements.txt             # Dependências Python (Pillow)
├── personagens/                 # Imagens originais de entrada para o pixelArt.py
├── personagens_pixel_art/       # Pixel arts geradas (servidas automaticamente pelo Vite)
├── index.html                   # Entrada HTML da aplicação web
├── package.json                 # Scripts e dependências React + TypeScript
├── vite.config.ts               # Configuração do Vite + servidor para personagens_pixel_art/
└── src/
    ├── types/game.ts            # Tipagens TypeScript completas
    ├── data/monsters.ts         # Catálogo de seres mitológicos (placeholders editáveis)
    ├── engine/
    │   ├── expression.ts        # Avaliador seguro de expressões, parênteses e resistências
    │   ├── gameEngine.ts        # Regras completas da partida (decks, turnos, tesouros, fim)
    │   └── __tests__/           # Testes unitários das regras (Vitest)
    ├── components/
    │   ├── cards/               # CardBack, MonsterCardFrame, NumberCard, OperatorCard, TreasureCard
    │   ├── game/                # SetupScreen, SecretSelectionPanel, ExpressionBuilder, AttackResolutionPanel
    │   └── modals/              # RulesModal, CardGalleryModal (com testador de frame)
    ├── styles/theme.css         # Tema visual de card game "Batalha Numérica"
    ├── App.tsx                  # Orquestração da mesa e fluxo de fases
    └── main.tsx                 # Bootstrap React
```
