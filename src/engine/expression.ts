import type {
  DamageCalculation,
  MonsterResistance,
  OperatorSymbol,
} from '../types/game';

/**
 * Ordem de prioridade quando duas resistências ativas de uma Entidade Lendária
 * aparecem na mesma expressão fechada:
 * "dispara primeiro a resistência mais forte (por exemplo, multiplicação antes de soma)."
 */
export const RESISTANCE_PRIORITY: Record<OperatorSymbol, number> = {
  x: 4,
  '/': 3,
  '+': 2,
  '-': 1,
};

export const OPERATOR_DISPLAY: Record<OperatorSymbol, string> = {
  '+': '+',
  '-': '−',
  x: '×',
  '/': '÷',
};

type Token =
  | { type: 'number'; value: number }
  | { type: 'op'; symbol: OperatorSymbol }
  | { type: 'lparen' }
  | { type: 'rparen' };

export function buildTokens(
  numbers: number[],
  operators: OperatorSymbol[],
  openParens: number[],
  closeParens: number[],
  powerTargetIndex: number | null = null,
): { tokens: Token[]; expressionString: string; error?: string } {
  if (numbers.length === 0 || operators.length !== numbers.length - 1) {
    return {
      tokens: [],
      expressionString: '',
      error: 'Preencha todos os espaços de números e operadores.',
    };
  }

  let balance = 0;
  const tokens: Token[] = [];
  const parts: string[] = [];

  for (let i = 0; i < numbers.length; i++) {
    const opens = Math.max(0, openParens[i] ?? 0);
    const closes = Math.max(0, closeParens[i] ?? 0);

    for (let o = 0; o < opens; o++) {
      tokens.push({ type: 'lparen' });
      balance++;
    }

    const isSquared = powerTargetIndex === i;
    const effectiveValue = isSquared ? numbers[i] * numbers[i] : numbers[i];
    tokens.push({ type: 'number', value: effectiveValue });

    const openStr = '('.repeat(opens);
    const closeStr = ')'.repeat(closes);
    parts.push(`${openStr}${numbers[i]}${isSquared ? '²' : ''}${closeStr}`);

    for (let c = 0; c < closes; c++) {
      tokens.push({ type: 'rparen' });
      balance--;
      if (balance < 0) {
        return {
          tokens: [],
          expressionString: parts.join(' '),
          error: 'Parênteses desbalanceados: há um ")" sem "(" correspondente.',
        };
      }
    }

    if (i < operators.length) {
      tokens.push({ type: 'op', symbol: operators[i] });
      parts.push(OPERATOR_DISPLAY[operators[i]]);
    }
  }

  if (balance !== 0) {
    return {
      tokens: [],
      expressionString: parts.join(' '),
      error: `Falta fechar ${balance} parêntese${balance > 1 ? 's' : ''} ")".`,
    };
  }

  return {
    tokens,
    expressionString: parts.join(' '),
  };
}

/**
 * Avaliador seguro por descida recursiva (sem eval).
 * Precedência padrão: parênteses -> multiplicação/divisão -> soma/subtração.
 */
export function evaluateTokens(tokens: Token[]): { value: number; error?: string } {
  let pos = 0;

  function peek(): Token | undefined {
    return tokens[pos];
  }

  function consume(): Token {
    return tokens[pos++];
  }

  function parseExpression(): number {
    let left = parseTerm();
    while (true) {
      const next = peek();
      if (next?.type === 'op' && (next.symbol === '+' || next.symbol === '-')) {
        consume();
        const right = parseTerm();
        left = next.symbol === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseTerm(): number {
    let left = parseFactor();
    while (true) {
      const next = peek();
      if (next?.type === 'op' && (next.symbol === 'x' || next.symbol === '/')) {
        consume();
        const right = parseFactor();
        if (next.symbol === '/') {
          if (Math.abs(right) < 1e-12) {
            throw new Error('Divisão por zero não é permitida.');
          }
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseFactor(): number {
    const token = peek();
    if (!token) {
      throw new Error('Expressão incompleta.');
    }
    if (token.type === 'number') {
      consume();
      return token.value;
    }
    if (token.type === 'lparen') {
      consume();
      const val = parseExpression();
      const closing = peek();
      if (!closing || closing.type !== 'rparen') {
        throw new Error('Parêntese não fechado.');
      }
      consume();
      return val;
    }
    throw new Error('Expressão inválida.');
  }

  try {
    const value = parseExpression();
    if (pos !== tokens.length) {
      return { value: 0, error: 'Expressão mal formada.' };
    }
    if (!Number.isFinite(value)) {
      return { value: 0, error: 'Resultado numérico inválido.' };
    }
    return { value };
  } catch (err) {
    return {
      value: 0,
      error: err instanceof Error ? err.message : 'Erro ao calcular a expressão.',
    };
  }
}

/**
 * Determina qual resistência (no máximo uma por ataque) dispara na rodada.
 * Se duas resistências ativas estiverem presentes na expressão, dispara a mais forte.
 */
export function resolveTriggeredResistance(
  operatorsUsed: OperatorSymbol[],
  resistances: MonsterResistance[],
): OperatorSymbol | null {
  const activeMatching = resistances.filter(
    (res) => !res.used && operatorsUsed.includes(res.operator),
  );

  if (activeMatching.length === 0) {
    return null;
  }

  activeMatching.sort(
    (a, b) => RESISTANCE_PRIORITY[b.operator] - RESISTANCE_PRIORITY[a.operator],
  );

  return activeMatching[0].operator;
}

/**
 * Calcula o dano completo da rodada:
 * 1. Se o tesouro Potenciação estiver ativo, eleva ao quadrado (n²) apenas a carta de número escolhida.
 * 2. Avalia a expressão matemática (com ordem dos números, operadores e parênteses).
 * 3. Se o tesouro Dobro (×2) estiver ativo, multiplica por 2 o resultado final de toda a expressão.
 * 4. Se o resultado for decimal, arredonda para baixo. O inimigo só sofre dano se > 0.
 * 5. Se a expressão contiver operador de resistência ativa, reduz o dano em 50% (arredondado para baixo).
 */
export function calculateRoundDamage(params: {
  numbers: number[];
  operators: OperatorSymbol[];
  openParens: number[];
  closeParens: number[];
  resistances: MonsterResistance[];
  powerTargetIndex: number | null;
  useDoubleTreasure?: boolean;
  bigNumberTreasureValue: number | null;
}): DamageCalculation {
  const {
    numbers,
    operators,
    openParens,
    closeParens,
    resistances,
    powerTargetIndex,
    useDoubleTreasure = false,
    bigNumberTreasureValue,
  } = params;

  const hasValidPowerTarget =
    powerTargetIndex !== null &&
    powerTargetIndex >= 0 &&
    powerTargetIndex < numbers.length;
  const powerTargetValue = hasValidPowerTarget ? numbers[powerTargetIndex] : null;

  const built = buildTokens(
    numbers,
    operators,
    openParens,
    closeParens,
    hasValidPowerTarget ? powerTargetIndex : null,
  );
  if (built.error) {
    return {
      valid: false,
      error: built.error,
      expressionString: built.expressionString,
      rawResult: 0,
      usedPowerTreasure: hasValidPowerTarget,
      powerTargetValue,
      usedDoubleTreasure: useDoubleTreasure,
      usedBigNumberTreasureValue: bigNumberTreasureValue,
      flooredBeforeResistance: 0,
      triggeredResistance: null,
      finalDamage: 0,
    };
  }

  const evaluated = evaluateTokens(built.tokens);
  if (evaluated.error) {
    return {
      valid: false,
      error: evaluated.error,
      expressionString: built.expressionString,
      rawResult: 0,
      usedPowerTreasure: hasValidPowerTarget,
      powerTargetValue,
      usedDoubleTreasure: useDoubleTreasure,
      usedBigNumberTreasureValue: bigNumberTreasureValue,
      flooredBeforeResistance: 0,
      triggeredResistance: null,
      finalDamage: 0,
    };
  }

  // Corrigir imprecisões minúsculas de ponto flutuante (ex: 2.9999999999999996 -> 3)
  const cleanFloat = (n: number) => {
    const nearest = Math.round(n);
    return Math.abs(n - nearest) < 1e-9 ? nearest : n;
  };

  const baseResult = cleanFloat(evaluated.value);
  const rawResult = useDoubleTreasure ? cleanFloat(baseResult * 2) : baseResult;
  const displayExpression = useDoubleTreasure
    ? `(${built.expressionString}) × 2`
    : built.expressionString;
  const flooredBeforeResistance = Math.floor(rawResult);
  const positiveDamage = flooredBeforeResistance > 0 ? flooredBeforeResistance : 0;

  const triggeredResistance = resolveTriggeredResistance(operators, resistances);
  const finalDamage = triggeredResistance
    ? Math.floor(positiveDamage / 2)
    : positiveDamage;

  return {
    valid: true,
    expressionString: displayExpression,
    rawResult,
    usedPowerTreasure: hasValidPowerTarget,
    powerTargetValue,
    usedDoubleTreasure: useDoubleTreasure,
    usedBigNumberTreasureValue: bigNumberTreasureValue,
    flooredBeforeResistance,
    triggeredResistance,
    finalDamage,
  };
}
