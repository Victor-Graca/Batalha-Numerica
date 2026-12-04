import { MONSTER_CATALOG, TIER_ORDER } from '../data/monsters';
import type {
  ActiveMonster,
  DamageCalculation,
  GameState,
  MonsterDefinition,
  NumberCard,
  OperatorCard,
  OperatorSymbol,
  Player,
  RoundLogEntry,
  TreasureCard,
} from '../types/game';
import { calculateRoundDamage } from './expression';

/**
 * Distribuição exata em formato de sino do deck de números (65 cartas, média 5,35).
 * Conforme `jogo_resumo.md`: não é reembaralhado.
 */
export const NUMBER_DECK_DISTRIBUTION: ReadonlyArray<{ value: number; count: number }> = [
  { value: 1, count: 3 },
  { value: 2, count: 5 },
  { value: 3, count: 7 },
  { value: 4, count: 10 },
  { value: 5, count: 10 },
  { value: 6, count: 10 },
  { value: 7, count: 7 },
  { value: 8, count: 5 },
  { value: 9, count: 5 },
  { value: 10, count: 3 },
];

/**
 * Deck de operadores: 4 cópias de cada (+, -, x, /) = 16 cartas no total.
 */
export const OPERATOR_SYMBOLS: readonly OperatorSymbol[] = ['+', '-', 'x', '/'];
export const OPERATOR_COPIES_EACH = 4;

export type RngFn = () => number;

export function shuffle<T>(items: T[], rng: RngFn = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randomInt(min: number, max: number, rng: RngFn = Math.random): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function createNumberDeck(rng: RngFn = Math.random): NumberCard[] {
  const deck: NumberCard[] = [];
  let seq = 1;
  for (const entry of NUMBER_DECK_DISTRIBUTION) {
    for (let i = 0; i < entry.count; i++) {
      deck.push({
        id: `num-${entry.value}-${seq++}`,
        value: entry.value,
      });
    }
  }
  return shuffle(deck, rng);
}

export function createOperatorDeck(rng: RngFn = Math.random): OperatorCard[] {
  const deck: OperatorCard[] = [];
  let seq = 1;
  for (const symbol of OPERATOR_SYMBOLS) {
    for (let i = 0; i < OPERATOR_COPIES_EACH; i++) {
      deck.push({
        id: `op-${symbol}-${seq++}`,
        symbol,
      });
    }
  }
  return shuffle(deck, rng);
}

/**
 * Sorteia 3 seres mitológicos (1 Arauto, 1 Guardião e 1 Lendário),
 * obrigatoriamente de mitologias diferentes entre si.
 */
export function drawMatchMonsters(
  playerCount: 3 | 4,
  catalog: MonsterDefinition[] = MONSTER_CATALOG,
  rng: RngFn = Math.random,
): ActiveMonster[] {
  const mythologyIds = Array.from(new Set(catalog.map((m) => m.mythologyId)));
  if (mythologyIds.length < 3) {
    throw new Error('São necessárias pelo menos 3 mitologias diferentes no catálogo.');
  }

  const chosenMythologies = shuffle(mythologyIds, rng).slice(0, 3);

  return TIER_ORDER.map((tier, idx) => {
    const mythId = chosenMythologies[idx];
    const candidates = catalog.filter(
      (m) => m.mythologyId === mythId && m.tier === tier,
    );
    if (candidates.length === 0) {
      throw new Error(`Falta um ser do nível "${tier}" para a mitologia "${mythId}".`);
    }
    const definition = candidates[Math.floor(rng() * candidates.length)];
    const [minHp, maxHp] =
      playerCount === 3 ? definition.hpRange3Players : definition.hpRange4Players;
    // Arredondar em múltiplos de 5 dentro da faixa para leitura limpa de RPG/cartas
    const stepCount = Math.floor((maxHp - minHp) / 5);
    const hp = minHp + randomInt(0, stepCount, rng) * 5;

    return {
      definition,
      maxHp: hp,
      currentHp: hp,
      resistances: definition.defaultResistances.map((op) => ({
        operator: op,
        used: false,
      })),
    };
  });
}

/**
 * Sorteia `count` operadores do deck. Quando o deck acaba, o descarte de operadores
 * é reembaralhado automaticamente de volta para o deck.
 */
export function drawOperators(
  deck: OperatorCard[],
  discard: OperatorCard[],
  count: number,
  rng: RngFn = Math.random,
): {
  drawn: OperatorCard[];
  nextDeck: OperatorCard[];
  nextDiscard: OperatorCard[];
  reshuffled: boolean;
} {
  let workingDeck = [...deck];
  let workingDiscard = [...discard];
  const drawn: OperatorCard[] = [];
  let reshuffled = false;

  for (let i = 0; i < count; i++) {
    if (workingDeck.length === 0) {
      if (workingDiscard.length === 0) {
        break;
      }
      workingDeck = shuffle(workingDiscard, rng);
      workingDiscard = [];
      reshuffled = true;
    }
    const card = workingDeck.shift();
    if (card) {
      drawn.push(card);
    }
  }

  return {
    drawn,
    nextDeck: workingDeck,
    nextDiscard: workingDiscard,
    reshuffled,
  };
}

let treasureSeq = 1;

export function createRandomTreasure(rng: RngFn = Math.random): TreasureCard {
  const roll = rng();
  if (roll < 1 / 3) {
    const value = randomInt(13, 15, rng);
    return {
      id: `treasure-big-${treasureSeq++}`,
      type: 'numero_grande',
      value,
      name: `Número Grande (${value})`,
      description: `Substitui uma das cartas de número reveladas na rodada pelo valor ${value}.`,
    };
  }

  if (roll < 2 / 3) {
    return {
      id: `treasure-pow-${treasureSeq++}`,
      type: 'potenciacao',
      name: 'Potenciação (x²)',
      description: 'Eleva ao quadrado 1 carta de número escolhida na expressão (n²).',
    };
  }

  return {
    id: `treasure-double-${treasureSeq++}`,
    type: 'dobro',
    name: 'Dobro (×2)',
    description: 'Multiplica por 2 o resultado final de toda a expressão da rodada.',
  };
}

/**
 * Calcula quantos ataques completos ainda restam na partida com base no deck de números.
 * Fórmula: cada ataque consome N cartas na compra pós-ataque, exceto o ataque final
 * (19 compras + 1 ataque final = 20 com 3 jogadores; 14 + 1 = 15 com 4 jogadores).
 */
export function getRemainingAttacks(numberDeckSize: number, playerCount: 3 | 4): number {
  return Math.floor(numberDeckSize / playerCount) + 1;
}

export function startNewGame(params: {
  playerCount: 3 | 4;
  playerNames?: string[];
  privacyMode?: boolean;
  rng?: RngFn;
}): GameState {
  const { playerCount, playerNames, privacyMode = true, rng = Math.random } = params;

  const numberDeck = createNumberDeck(rng);
  const initialOpDeck = createOperatorDeck(rng);
  const monstersQueue = drawMatchMonsters(playerCount, MONSTER_CATALOG, rng);

  // Cada jogador começa com 2 cartas de números (3p -> sobram 59; 4p -> sobram 57)
  const players: Player[] = Array.from({ length: playerCount }, (_, idx) => {
    const hand = numberDeck.splice(0, 2);
    const customName = playerNames?.[idx]?.trim();
    return {
      id: `player-${idx + 1}`,
      name: customName || `Guerreiro ${idx + 1}`,
      hand,
    };
  });

  // Sortear (N° jogadores - 1) cartas de operadores visíveis para a 1ª rodada
  const { drawn: currentOperators, nextDeck: operatorDeck, nextDiscard: operatorDiscard } =
    drawOperators(initialOpDeck, [], playerCount - 1, rng);

  return {
    phase: 'secret_selection',
    playerCount,
    players,
    currentSelectingPlayerIndex: 0,
    privacyMode,
    numberDeck,
    numberDiscard: [],
    operatorDeck,
    operatorDiscard,
    currentOperators,
    playedNumbers: [],
    monstersQueue,
    currentMonsterIndex: 0,
    tableTreasures: [],
    usedTreasures: [],
    round: 1,
    lastAttackSummary: null,
    combatLog: [],
    defeatReason: null,
  };
}

/**
 * Registra a escolha fechada (secreta) de uma carta de número por um jogador.
 */
export function selectSecretNumberCard(
  state: GameState,
  playerId: string,
  cardId: string,
): GameState {
  if (state.phase !== 'secret_selection') {
    return state;
  }

  // Evita que o mesmo jogador jogue duas cartas na mesma rodada
  if (state.playedNumbers.some((p) => p.playerId === playerId)) {
    return state;
  }

  const playerIndex = state.players.findIndex((p) => p.id === playerId);
  if (playerIndex === -1) {
    return state;
  }

  const player = state.players[playerIndex];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card) {
    return state;
  }

  const nextPlayers = state.players.map((p, idx) =>
    idx === playerIndex
      ? { ...p, hand: p.hand.filter((c) => c.id !== cardId) }
      : p,
  );

  const nextPlayedNumbers = [
    ...state.playedNumbers,
    {
      playerId: player.id,
      playerName: player.name,
      card,
    },
  ];

  // Encontrar próximo jogador que ainda não escolheu
  const nextPendingIndex = nextPlayers.findIndex(
    (p) => !nextPlayedNumbers.some((played) => played.playerId === p.id),
  );

  return {
    ...state,
    players: nextPlayers,
    playedNumbers: nextPlayedNumbers,
    currentSelectingPlayerIndex:
      nextPendingIndex === -1 ? state.playerCount : nextPendingIndex,
  };
}

/**
 * Revela todas as cartas jogadas fechadas simultaneamente e libera a montagem da expressão.
 */
export function revealPlayedCards(state: GameState): GameState {
  if (
    state.phase !== 'secret_selection' ||
    state.playedNumbers.length !== state.playerCount
  ) {
    return state;
  }

  return {
    ...state,
    phase: 'build_expression',
  };
}

/**
 * Executa o ataque da rodada com a expressão fechada e os tesouros anunciados.
 */
export function executeAttack(
  state: GameState,
  params: {
    orderedNumberIds: string[];
    orderedOperatorIds: string[];
    openParens: number[];
    closeParens: number[];
    activeBigNumberTreasureId: string | null;
    replacedNumberCardId: string | null;
    activePowerTreasureId: string | null;
    powerTargetNumberId: string | null;
    activeDoubleTreasureId?: string | null;
    rng?: RngFn;
  },
): { nextState: GameState; calculation: DamageCalculation } {
  const {
    orderedNumberIds,
    orderedOperatorIds,
    openParens,
    closeParens,
    activeBigNumberTreasureId,
    replacedNumberCardId,
    activePowerTreasureId,
    powerTargetNumberId,
    activeDoubleTreasureId = null,
    rng = Math.random,
  } = params;

  const currentMonster = state.monstersQueue[state.currentMonsterIndex];

  // Validar e montar os valores numéricos
  const bigTreasure = activeBigNumberTreasureId
    ? state.tableTreasures.find(
        (t) => t.id === activeBigNumberTreasureId && t.type === 'numero_grande',
      ) ?? null
    : null;

  const powerTreasure = activePowerTreasureId
    ? state.tableTreasures.find(
        (t) => t.id === activePowerTreasureId && t.type === 'potenciacao',
      ) ?? null
    : null;

  const doubleTreasure = activeDoubleTreasureId
    ? state.tableTreasures.find(
        (t) => t.id === activeDoubleTreasureId && t.type === 'dobro',
      ) ?? null
    : null;

  const availableNumbersMap = new Map<string, number>();
  for (const played of state.playedNumbers) {
    if (bigTreasure && played.card.id === replacedNumberCardId) {
      continue;
    }
    availableNumbersMap.set(played.card.id, played.card.value);
  }
  if (bigTreasure && bigTreasure.value !== undefined) {
    availableNumbersMap.set(bigTreasure.id, bigTreasure.value);
  }

  const availableOpsMap = new Map<string, OperatorSymbol>();
  for (const op of state.currentOperators) {
    availableOpsMap.set(op.id, op.symbol);
  }

  // Verificar se todos os números esperados e todos os operadores obrigatórios foram usados
  const usedNumberSet = new Set(orderedNumberIds);
  const usedOpSet = new Set(orderedOperatorIds);

  if (
    orderedNumberIds.length !== state.playerCount ||
    usedNumberSet.size !== state.playerCount ||
    !orderedNumberIds.every((id) => availableNumbersMap.has(id))
  ) {
    return {
      nextState: state,
      calculation: {
        valid: false,
        error: 'Todos os espaços de número precisam ser preenchidos com cartas válidas.',
        expressionString: '',
        rawResult: 0,
        usedPowerTreasure: Boolean(powerTreasure),
        powerTargetValue: null,
        usedDoubleTreasure: Boolean(doubleTreasure),
        usedBigNumberTreasureValue: bigTreasure?.value ?? null,
        flooredBeforeResistance: 0,
        triggeredResistance: null,
        finalDamage: 0,
      },
    };
  }

  if (
    orderedOperatorIds.length !== state.playerCount - 1 ||
    usedOpSet.size !== state.playerCount - 1 ||
    !orderedOperatorIds.every((id) => availableOpsMap.has(id))
  ) {
    return {
      nextState: state,
      calculation: {
        valid: false,
        error: 'Todos os operadores sorteados na rodada devem ser usados obrigatoriamente.',
        expressionString: '',
        rawResult: 0,
        usedPowerTreasure: Boolean(powerTreasure),
        powerTargetValue: null,
        usedDoubleTreasure: Boolean(doubleTreasure),
        usedBigNumberTreasureValue: bigTreasure?.value ?? null,
        flooredBeforeResistance: 0,
        triggeredResistance: null,
        finalDamage: 0,
      },
    };
  }

  const numbers = orderedNumberIds.map((id) => availableNumbersMap.get(id)!);
  const operators = orderedOperatorIds.map((id) => availableOpsMap.get(id)!);

  let powerTargetIndex: number | null = null;
  if (powerTreasure) {
    const idx = powerTargetNumberId ? orderedNumberIds.indexOf(powerTargetNumberId) : -1;
    if (idx === -1) {
      return {
        nextState: state,
        calculation: {
          valid: false,
          error: 'Escolha qual carta de número da expressão receberá a Potenciação (²).',
          expressionString: '',
          rawResult: 0,
          usedPowerTreasure: true,
          powerTargetValue: null,
          usedDoubleTreasure: Boolean(doubleTreasure),
          usedBigNumberTreasureValue: bigTreasure?.value ?? null,
          flooredBeforeResistance: 0,
          triggeredResistance: null,
          finalDamage: 0,
        },
      };
    }
    powerTargetIndex = idx;
  }

  const calculation = calculateRoundDamage({
    numbers,
    operators,
    openParens,
    closeParens,
    resistances: currentMonster.resistances,
    powerTargetIndex,
    useDoubleTreasure: Boolean(doubleTreasure),
    bigNumberTreasureValue: bigTreasure?.value ?? null,
  });

  if (!calculation.valid) {
    return { nextState: state, calculation };
  }

  // Atualizar vida e resistências do monstro atual
  const monsterHpBefore = currentMonster.currentHp;
  const monsterHpAfter = Math.max(0, monsterHpBefore - calculation.finalDamage);
  const monsterDefeated = monsterHpAfter === 0;

  const updatedResistances = currentMonster.resistances.map((r) =>
    r.operator === calculation.triggeredResistance && !r.used
      ? { ...r, used: true }
      : r,
  );

  const nextMonstersQueue = state.monstersQueue.map((m, idx) =>
    idx === state.currentMonsterIndex
      ? { ...m, currentHp: monsterHpAfter, resistances: updatedResistances }
      : m,
  );

  // Consumir tesouros anunciados na expressão fechada
  const spentTreasureIds = new Set<string>();
  if (bigTreasure) spentTreasureIds.add(bigTreasure.id);
  if (powerTreasure) spentTreasureIds.add(powerTreasure.id);
  if (doubleTreasure) spentTreasureIds.add(doubleTreasure.id);

  const spentTreasures = state.tableTreasures.filter((t) => spentTreasureIds.has(t.id));
  let nextTableTreasures = state.tableTreasures.filter((t) => !spentTreasureIds.has(t.id));
  const nextUsedTreasures = [...state.usedTreasures, ...spentTreasures];

  // Ao derrotar Arauto (0) ou Guardião (1), o grupo ganha um tesouro no centro da mesa
  let rewardTreasure: TreasureCard | undefined;
  const isFinalBoss = state.currentMonsterIndex === state.monstersQueue.length - 1;

  if (monsterDefeated && !isFinalBoss) {
    rewardTreasure = createRandomTreasure(rng);
    nextTableTreasures = [...nextTableTreasures, rewardTreasure];
  }

  const summary: RoundLogEntry = {
    round: state.round,
    monsterName: currentMonster.definition.name,
    monsterTier: currentMonster.definition.tier,
    expressionString: calculation.expressionString,
    rawResult: calculation.rawResult,
    usedPowerTreasure: calculation.usedPowerTreasure,
    powerTargetValue: calculation.powerTargetValue,
    usedDoubleTreasure: calculation.usedDoubleTreasure,
    usedBigNumberTreasureValue: calculation.usedBigNumberTreasureValue,
    triggeredResistance: calculation.triggeredResistance,
    finalDamage: calculation.finalDamage,
    monsterHpBefore,
    monsterHpAfter,
    monsterDefeated,
    rewardTreasure,
  };

  // Se derrotou a Entidade lendária -> VITÓRIA imediata (não precisa comprar cartas)
  if (monsterDefeated && isFinalBoss) {
    return {
      calculation,
      nextState: {
        ...state,
        phase: 'victory',
        monstersQueue: nextMonstersQueue,
        tableTreasures: nextTableTreasures,
        usedTreasures: nextUsedTreasures,
        lastAttackSummary: summary,
        combatLog: [summary, ...state.combatLog],
      },
    };
  }

  return {
    calculation,
    nextState: {
      ...state,
      phase: 'attack_resolution',
      monstersQueue: nextMonstersQueue,
      tableTreasures: nextTableTreasures,
      usedTreasures: nextUsedTreasures,
      lastAttackSummary: summary,
      combatLog: [summary, ...state.combatLog],
    },
  };
}

/**
 * Avança após a tela de resolução do ataque:
 * - Descarta os números jogados (nunca voltam ao deck) e os operadores da rodada
 * - Cada jogador tenta comprar 1 carta de número; se algum não puder -> DERROTA
 * - Se o inimigo atual foi derrotado, avança para o próximo nível (Guardião / Entidade)
 * - Sorteia novos operadores (reembaralhando o descarte de operadores se acabar)
 */
export function advanceAfterAttack(
  state: GameState,
  rng: RngFn = Math.random,
): GameState {
  if (state.phase !== 'attack_resolution') {
    return state;
  }

  const nextNumberDiscard = [
    ...state.numberDiscard,
    ...state.playedNumbers.map((p) => p.card),
  ];
  const nextOperatorDiscard = [...state.operatorDiscard, ...state.currentOperators];

  // Verificar se todos os jogadores conseguem comprar 1 carta do deck de números
  if (state.numberDeck.length < state.playerCount) {
    return {
      ...state,
      phase: 'defeat',
      numberDiscard: nextNumberDiscard,
      operatorDiscard: nextOperatorDiscard,
      playedNumbers: [],
      currentOperators: [],
      defeatReason: `O deck de números ficou com apenas ${state.numberDeck.length} carta(s), insuficiente para os ${state.playerCount} jogadores comprarem após o ataque.`,
    };
  }

  const nextNumberDeck = [...state.numberDeck];
  const nextPlayers = state.players.map((player) => {
    const drawnCard = nextNumberDeck.shift()!;
    return {
      ...player,
      hand: [...player.hand, drawnCard],
    };
  });

  // Avançar inimigo se derrotado
  const currentMonster = state.monstersQueue[state.currentMonsterIndex];
  const nextMonsterIndex =
    currentMonster.currentHp === 0
      ? Math.min(state.currentMonsterIndex + 1, state.monstersQueue.length - 1)
      : state.currentMonsterIndex;

  // Sortear novos operadores para a próxima rodada
  const {
    drawn: nextOperators,
    nextDeck: nextOperatorDeck,
    nextDiscard: finalOperatorDiscard,
  } = drawOperators(state.operatorDeck, nextOperatorDiscard, state.playerCount - 1, rng);

  return {
    ...state,
    phase: 'secret_selection',
    players: nextPlayers,
    currentSelectingPlayerIndex: 0,
    numberDeck: nextNumberDeck,
    numberDiscard: nextNumberDiscard,
    operatorDeck: nextOperatorDeck,
    operatorDiscard: finalOperatorDiscard,
    currentOperators: nextOperators,
    playedNumbers: [],
    currentMonsterIndex: nextMonsterIndex,
    round: state.round + 1,
    lastAttackSummary: null,
  };
}
