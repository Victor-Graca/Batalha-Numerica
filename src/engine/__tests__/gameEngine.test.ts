import { describe, expect, it } from 'vitest';
import { calculateRoundDamage, resolveTriggeredResistance } from '../expression';
import {
  advanceAfterAttack,
  createNumberDeck,
  createOperatorDeck,
  createRandomTreasure,
  drawOperators,
  executeAttack,
  getRemainingAttacks,
  revealPlayedCards,
  selectSecretNumberCard,
  startNewGame,
} from '../gameEngine';

describe('Decks e Preparação (regras de jogo_resumo.md)', () => {
  it('cria o deck de números com 65 cartas, distribuição em sino e média ~5,35', () => {
    const deck = createNumberDeck();
    expect(deck).toHaveLength(65);

    const counts: Record<number, number> = {};
    let sum = 0;
    for (const c of deck) {
      counts[c.value] = (counts[c.value] ?? 0) + 1;
      sum += c.value;
    }

    expect(counts).toEqual({
      1: 3,
      2: 5,
      3: 7,
      4: 10,
      5: 10,
      6: 10,
      7: 7,
      8: 5,
      9: 5,
      10: 3,
    });
    expect(Number((sum / deck.length).toFixed(2))).toBe(5.35);
  });

  it('cria o deck de operadores com 16 cartas (4 de cada)', () => {
    const deck = createOperatorDeck();
    expect(deck).toHaveLength(16);

    const counts: Record<string, number> = {};
    for (const c of deck) {
      counts[c.symbol] = (counts[c.symbol] ?? 0) + 1;
    }
    expect(counts).toEqual({ '+': 4, '-': 4, x: 4, '/': 4 });
  });

  it('prepara partida de 3 jogadores com 59 cartas no deck, 2 operadores e 20 ataques máximos', () => {
    const state = startNewGame({ playerCount: 3 });
    expect(state.players).toHaveLength(3);
    state.players.forEach((p) => expect(p.hand).toHaveLength(2));
    expect(state.numberDeck).toHaveLength(59);
    expect(state.currentOperators).toHaveLength(2);
    expect(getRemainingAttacks(state.numberDeck.length, 3)).toBe(20);
  });

  it('prepara partida de 4 jogadores com 57 cartas no deck, 3 operadores e 15 ataques máximos', () => {
    const state = startNewGame({ playerCount: 4 });
    expect(state.players).toHaveLength(4);
    state.players.forEach((p) => expect(p.hand).toHaveLength(2));
    expect(state.numberDeck).toHaveLength(57);
    expect(state.currentOperators).toHaveLength(3);
    expect(getRemainingAttacks(state.numberDeck.length, 4)).toBe(15);
  });

  it('sorteia 3 seres mitológicos na ordem Arauto -> Guardião -> Lendário de mitologias diferentes', () => {
    for (let i = 0; i < 20; i++) {
      const state3 = startNewGame({ playerCount: 3 });
      expect(state3.monstersQueue.map((m) => m.definition.tier)).toEqual([
        'criatura',
        'guardiao',
        'entidade',
      ]);

      const myths = new Set(state3.monstersQueue.map((m) => m.definition.mythologyId));
      expect(myths.size).toBe(3);

      // Faixas de HP para 3 jogadores
      expect(state3.monstersQueue[0].maxHp).toBeGreaterThanOrEqual(80);
      expect(state3.monstersQueue[0].maxHp).toBeLessThanOrEqual(100);
      expect(state3.monstersQueue[1].maxHp).toBeGreaterThanOrEqual(140);
      expect(state3.monstersQueue[1].maxHp).toBeLessThanOrEqual(180);
      expect(state3.monstersQueue[2].maxHp).toBeGreaterThanOrEqual(220);
      expect(state3.monstersQueue[2].maxHp).toBeLessThanOrEqual(260);

      // Quantidade de resistências por nível
      expect(state3.monstersQueue[0].resistances).toHaveLength(0);
      expect(state3.monstersQueue[1].resistances).toHaveLength(1);
      expect(state3.monstersQueue[2].resistances).toHaveLength(2);
    }

    const state4 = startNewGame({ playerCount: 4 });
    expect(state4.monstersQueue[0].maxHp).toBeGreaterThanOrEqual(150);
    expect(state4.monstersQueue[0].maxHp).toBeLessThanOrEqual(180);
    expect(state4.monstersQueue[1].maxHp).toBeGreaterThanOrEqual(250);
    expect(state4.monstersQueue[1].maxHp).toBeLessThanOrEqual(300);
    expect(state4.monstersQueue[2].maxHp).toBeGreaterThanOrEqual(400);
    expect(state4.monstersQueue[2].maxHp).toBeLessThanOrEqual(450);
  });

  it('reembaralha o descarte de operadores automaticamente quando o deck acaba no meio da compra', () => {
    const deck = [{ id: 'op-1', symbol: '+' as const }];
    const discard = [
      { id: 'op-2', symbol: 'x' as const },
      { id: 'op-3', symbol: '-' as const },
      { id: 'op-4', symbol: '/' as const },
    ];
    const res = drawOperators(deck, discard, 3);
    expect(res.drawn).toHaveLength(3);
    expect(res.reshuffled).toBe(true);
    expect(res.nextDeck).toHaveLength(1);
    expect(res.nextDiscard).toHaveLength(0);
  });
});

describe('Avaliação de Expressões, Parênteses, Resistências e Tesouros', () => {
  it('respeita precedência matemática e parênteses', () => {
    const noParens = calculateRoundDamage({
      numbers: [4, 5, 6],
      operators: ['+', 'x'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      resistances: [],
      powerTargetIndex: null,
      bigNumberTreasureValue: null,
    });
    expect(noParens.valid).toBe(true);
    expect(noParens.finalDamage).toBe(34); // 4 + (5 * 6)

    const withParens = calculateRoundDamage({
      numbers: [4, 5, 6],
      operators: ['+', 'x'],
      openParens: [1, 0, 0],
      closeParens: [0, 1, 0],
      resistances: [],
      powerTargetIndex: null,
      bigNumberTreasureValue: null,
    });
    expect(withParens.valid).toBe(true);
    expect(withParens.finalDamage).toBe(54); // (4 + 5) * 6
  });

  it('arredonda decimais para baixo e impede dano negativo', () => {
    const decimal = calculateRoundDamage({
      numbers: [7, 2, 1],
      operators: ['/', '+'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      resistances: [],
      powerTargetIndex: null,
      bigNumberTreasureValue: null,
    });
    expect(decimal.rawResult).toBe(4.5);
    expect(decimal.finalDamage).toBe(4);

    const negative = calculateRoundDamage({
      numbers: [2, 8, 3],
      operators: ['-', '-'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      resistances: [],
      powerTargetIndex: null,
      bigNumberTreasureValue: null,
    });
    expect(negative.rawResult).toBe(-9);
    expect(negative.finalDamage).toBe(0);
  });

  it('rejeita divisão por zero', () => {
    const divZero = calculateRoundDamage({
      numbers: [8, 5, 5],
      operators: ['/', '-'],
      openParens: [0, 1, 0],
      closeParens: [0, 0, 1],
      resistances: [],
      powerTargetIndex: null,
      bigNumberTreasureValue: null,
    });
    expect(divZero.valid).toBe(false);
    expect(divZero.error).toContain('Divisão por zero');
  });

  it('dispara apenas a resistência mais forte quando duas coincidem na mesma rodada', () => {
    const triggered = resolveTriggeredResistance(
      ['+', 'x'],
      [
        { operator: '+', used: false },
        { operator: 'x', used: false },
      ],
    );
    expect(triggered).toBe('x');

    // Depois que 'x' já foi usada, dispara '+'
    const triggeredNext = resolveTriggeredResistance(
      ['+', 'x'],
      [
        { operator: '+', used: false },
        { operator: 'x', used: true },
      ],
    );
    expect(triggeredNext).toBe('+');
  });

  it('aplica Potenciação (n²) apenas na carta de número escolhida da expressão e reduz 50% se houver resistência', () => {
    // Expressão: 2 + 5² + 4 = 2 + 25 + 4 = 31 -> Resistência '+' 50% floor(31 / 2) = 15
    const res = calculateRoundDamage({
      numbers: [2, 5, 4],
      operators: ['+', '+'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      resistances: [{ operator: '+', used: false }],
      powerTargetIndex: 1,
      bigNumberTreasureValue: null,
    });
    expect(res.valid).toBe(true);
    expect(res.expressionString).toBe('2 + 5² + 4');
    expect(res.rawResult).toBe(31);
    expect(res.powerTargetValue).toBe(5);
    expect(res.triggeredResistance).toBe('+');
    expect(res.finalDamage).toBe(15);
  });
});

describe('Fluxo completo de turno, tesouros, vitória e derrota', () => {
  it('concede tesouro ao derrotar o Arauto e avança para o Guardião', () => {
    let state = startNewGame({ playerCount: 3 });
    // Ajustar vida baixa do Arauto para testar derrota em 1 ataque
    state.monstersQueue[0].currentHp = 5;
    state.currentOperators = [
      { id: 'op-a', symbol: '+' },
      { id: 'op-b', symbol: 'x' },
    ];

    for (const p of state.players) {
      state = selectSecretNumberCard(state, p.id, p.hand[0].id);
    }
    state = revealPlayedCards(state);
    expect(state.phase).toBe('build_expression');

    const { nextState, calculation } = executeAttack(state, {
      orderedNumberIds: state.playedNumbers.map((p) => p.card.id),
      orderedOperatorIds: ['op-a', 'op-b'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      activeBigNumberTreasureId: null,
      replacedNumberCardId: null,
      activePowerTreasureId: null,
      powerTargetNumberId: null,
    });

    expect(calculation.valid).toBe(true);
    expect(nextState.phase).toBe('attack_resolution');
    expect(nextState.lastAttackSummary?.monsterDefeated).toBe(true);
    expect(nextState.tableTreasures).toHaveLength(1);

    const afterAdvance = advanceAfterAttack(nextState);
    expect(afterAdvance.phase).toBe('secret_selection');
    expect(afterAdvance.currentMonsterIndex).toBe(1); // Guardião
    expect(afterAdvance.numberDeck).toHaveLength(56); // 59 - 3 compradas
    expect(afterAdvance.numberDiscard).toHaveLength(3);
  });

  it('vence imediatamente ao derrotar o Lendário mesmo sem cartas suficientes para comprar', () => {
    let state = startNewGame({ playerCount: 3 });
    state.currentMonsterIndex = 2; // Lendário
    state.monstersQueue[2].currentHp = 1;
    state.numberDeck = state.numberDeck.slice(0, 2); // Apenas 2 cartas para 3 jogadores (ataque final!)
    state.currentOperators = [
      { id: 'op-a', symbol: '+' },
      { id: 'op-b', symbol: '+' },
    ];

    for (const p of state.players) {
      state = selectSecretNumberCard(state, p.id, p.hand[0].id);
    }
    state = revealPlayedCards(state);

    const { nextState } = executeAttack(state, {
      orderedNumberIds: state.playedNumbers.map((p) => p.card.id),
      orderedOperatorIds: ['op-a', 'op-b'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      activeBigNumberTreasureId: null,
      replacedNumberCardId: null,
      activePowerTreasureId: null,
      powerTargetNumberId: null,
    });

    expect(nextState.phase).toBe('victory');
  });

  it('perde se após o ataque não houver cartas suficientes no deck de números para todos comprarem', () => {
    let state = startNewGame({ playerCount: 3 });
    state.numberDeck = state.numberDeck.slice(0, 2); // Menos que 3 jogadores
    state.monstersQueue[0].currentHp = 500;
    state.currentOperators = [
      { id: 'op-a', symbol: '+' },
      { id: 'op-b', symbol: '+' },
    ];

    for (const p of state.players) {
      state = selectSecretNumberCard(state, p.id, p.hand[0].id);
    }
    state = revealPlayedCards(state);

    const { nextState } = executeAttack(state, {
      orderedNumberIds: state.playedNumbers.map((p) => p.card.id),
      orderedOperatorIds: ['op-a', 'op-b'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      activeBigNumberTreasureId: null,
      replacedNumberCardId: null,
      activePowerTreasureId: null,
      powerTargetNumberId: null,
    });

    expect(nextState.phase).toBe('attack_resolution');
    const afterAdvance = advanceAfterAttack(nextState);
    expect(afterAdvance.phase).toBe('defeat');
    expect(afterAdvance.defeatReason).toBeTruthy();
  });

  it('permite usar o tesouro Número Grande substituindo um número revelado e consome o tesouro', () => {
    let state = startNewGame({ playerCount: 3 });
    state.monstersQueue[0].currentHp = 200;
    state.tableTreasures = [
      {
        id: 't-big-15',
        type: 'numero_grande',
        value: 15,
        name: 'Número Grande (15)',
        description: 'Substitui uma carta revelada por 15.',
      },
    ];
    state.currentOperators = [
      { id: 'op-1', symbol: '+' },
      { id: 'op-2', symbol: 'x' },
    ];

    for (const p of state.players) {
      state = selectSecretNumberCard(state, p.id, p.hand[0].id);
    }
    state = revealPlayedCards(state);

    const [p0, p1, p2] = state.playedNumbers;
    const { nextState, calculation } = executeAttack(state, {
      orderedNumberIds: ['t-big-15', p1.card.id, p2.card.id],
      orderedOperatorIds: ['op-1', 'op-2'],
      openParens: [1, 0, 0],
      closeParens: [0, 1, 0],
      activeBigNumberTreasureId: 't-big-15',
      replacedNumberCardId: p0.card.id,
      activePowerTreasureId: null,
      powerTargetNumberId: null,
    });

    expect(calculation.valid).toBe(true);
    expect(calculation.finalDamage).toBe((15 + p1.card.value) * p2.card.value);
    expect(nextState.tableTreasures).toHaveLength(0);
    expect(nextState.usedTreasures).toHaveLength(1);
  });

  it('consome apenas 1 resistência do Lendário por ataque (a mais forte) e cada uma funciona uma única vez', () => {
    let state = startNewGame({ playerCount: 3 });
    state.currentMonsterIndex = 2;
    state.monstersQueue[2].currentHp = 500;
    state.monstersQueue[2].resistances = [
      { operator: '+', used: false },
      { operator: 'x', used: false },
    ];
    state.currentOperators = [
      { id: 'op-1', symbol: '+' },
      { id: 'op-2', symbol: 'x' },
    ];

    for (const p of state.players) {
      state = selectSecretNumberCard(state, p.id, p.hand[0].id);
    }
    state = revealPlayedCards(state);

    const { nextState, calculation } = executeAttack(state, {
      orderedNumberIds: state.playedNumbers.map((p) => p.card.id),
      orderedOperatorIds: ['op-1', 'op-2'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      activeBigNumberTreasureId: null,
      replacedNumberCardId: null,
      activePowerTreasureId: null,
      powerTargetNumberId: null,
    });

    expect(calculation.triggeredResistance).toBe('x');
    expect(nextState.monstersQueue[2].resistances).toEqual([
      { operator: '+', used: false },
      { operator: 'x', used: true },
    ]);
  });

  it('executa ataque com o tesouro Potenciação elevando apenas a carta de número escolhida', () => {
    let state = startNewGame({ playerCount: 3 });
    state.monstersQueue[0].currentHp = 200;
    state.tableTreasures = [
      {
        id: 't-pow-1',
        type: 'potenciacao',
        name: 'Potenciação (x²)',
        description: 'Eleva ao quadrado 1 carta de número escolhida na expressão (n²).',
      },
    ];
    state.currentOperators = [
      { id: 'op-1', symbol: '+' },
      { id: 'op-2', symbol: '+' },
    ];

    for (const p of state.players) {
      state = selectSecretNumberCard(state, p.id, p.hand[0].id);
    }
    state = revealPlayedCards(state);

    const [p0, p1, p2] = state.playedNumbers;
    const { nextState, calculation } = executeAttack(state, {
      orderedNumberIds: [p0.card.id, p1.card.id, p2.card.id],
      orderedOperatorIds: ['op-1', 'op-2'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      activeBigNumberTreasureId: null,
      replacedNumberCardId: null,
      activePowerTreasureId: 't-pow-1',
      powerTargetNumberId: p1.card.id,
    });

    const expected = p0.card.value + p1.card.value * p1.card.value + p2.card.value;
    expect(calculation.valid).toBe(true);
    expect(calculation.finalDamage).toBe(expected);
    expect(calculation.expressionString).toBe(
      `${p0.card.value} + ${p1.card.value}² + ${p2.card.value}`,
    );
    expect(nextState.tableTreasures).toHaveLength(0);
    expect(nextState.usedTreasures).toHaveLength(1);
  });

  it('executa ataque com o tesouro Dobro (×2) multiplicando toda a expressão final por 2 sem disparar resistência a x', () => {
    let state = startNewGame({ playerCount: 3 });
    state.monstersQueue[0].currentHp = 200;
    state.monstersQueue[0].resistances = [{ operator: 'x', used: false }];
    state.tableTreasures = [
      {
        id: 't-double-1',
        type: 'dobro',
        name: 'Dobro (×2)',
        description: 'Multiplica por 2 o resultado final de toda a expressão da rodada.',
      },
    ];
    state.currentOperators = [
      { id: 'op-1', symbol: '+' },
      { id: 'op-2', symbol: '+' },
    ];

    for (const p of state.players) {
      state = selectSecretNumberCard(state, p.id, p.hand[0].id);
    }
    state = revealPlayedCards(state);

    const [p0, p1, p2] = state.playedNumbers;
    const { nextState, calculation } = executeAttack(state, {
      orderedNumberIds: [p0.card.id, p1.card.id, p2.card.id],
      orderedOperatorIds: ['op-1', 'op-2'],
      openParens: [0, 0, 0],
      closeParens: [0, 0, 0],
      activeBigNumberTreasureId: null,
      replacedNumberCardId: null,
      activePowerTreasureId: null,
      powerTargetNumberId: null,
      activeDoubleTreasureId: 't-double-1',
    });

    const baseSum = p0.card.value + p1.card.value + p2.card.value;
    expect(calculation.valid).toBe(true);
    expect(calculation.usedDoubleTreasure).toBe(true);
    expect(calculation.triggeredResistance).toBeNull();
    expect(calculation.rawResult).toBe(baseSum * 2);
    expect(calculation.finalDamage).toBe(baseSum * 2);
    expect(calculation.expressionString).toBe(
      `(${p0.card.value} + ${p1.card.value} + ${p2.card.value}) × 2`,
    );
    expect(nextState.tableTreasures).toHaveLength(0);
    expect(nextState.usedTreasures).toHaveLength(1);
    expect(nextState.lastAttackSummary?.usedDoubleTreasure).toBe(true);
  });

  it('sorteia apenas Números Grandes entre 13 e 15, Potenciação (x²) ou Dobro (×2)', () => {
    const seenTypes = new Set<string>();
    const bigValues = new Set<number>();

    for (let i = 0; i < 120; i++) {
      const t = createRandomTreasure();
      seenTypes.add(t.type);
      if (t.type === 'numero_grande') {
        expect(t.value).toBeGreaterThanOrEqual(13);
        expect(t.value).toBeLessThanOrEqual(15);
        bigValues.add(t.value!);
      }
    }

    expect(seenTypes.has('numero_grande')).toBe(true);
    expect(seenTypes.has('potenciacao')).toBe(true);
    expect(seenTypes.has('dobro')).toBe(true);
    expect(bigValues.has(12)).toBe(false);
  });
});
