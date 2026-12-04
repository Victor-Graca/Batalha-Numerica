export type OperatorSymbol = '+' | '-' | 'x' | '/';

export type MonsterTier = 'criatura' | 'guardiao' | 'entidade';

export interface NumberCard {
  id: string;
  value: number;
}

export interface OperatorCard {
  id: string;
  symbol: OperatorSymbol;
}

export type TreasureType = 'numero_grande' | 'potenciacao' | 'dobro';

export interface TreasureCard {
  id: string;
  type: TreasureType;
  /** Presente apenas quando type === 'numero_grande' (valor entre 13 e 15) */
  value?: number;
  name: string;
  description: string;
}

export interface MonsterResistance {
  operator: OperatorSymbol;
  used: boolean;
}

export interface MonsterDefinition {
  id: string;
  name: string;
  tier: MonsterTier;
  mythologyId: string;
  mythologyName: string;
  hpRange3Players: [number, number];
  hpRange4Players: [number, number];
  defaultResistances: OperatorSymbol[];
  /** História da mitologia (placeholder editável em src/data/monsters.ts) */
  lore: string;
  /** Caminho opcional para a pixel art em /personagens_pixel_art/nome.png */
  imageSrc?: string;
  /** Símbolo visual temporário enquanto não há imagem pixel art */
  placeholderEmblem: string;
  /** Cor temática da mitologia para detalhes sutis */
  mythologyAccent: string;
}

export interface ActiveMonster {
  definition: MonsterDefinition;
  maxHp: number;
  currentHp: number;
  resistances: MonsterResistance[];
}

export interface Player {
  id: string;
  name: string;
  hand: NumberCard[];
}

export interface PlayedNumber {
  playerId: string;
  playerName: string;
  card: NumberCard;
}

export interface ExpressionSlotState {
  /** IDs dos números colocados nos N slots (null se vazio) */
  numberSlots: (string | null)[];
  /** IDs dos operadores colocados nos N-1 slots (null se vazio) */
  operatorSlots: (string | null)[];
  /** Quantidade de '(' antes de cada slot de número (tamanho N) */
  openParens: number[];
  /** Quantidade de ')' após cada slot de número (tamanho N) */
  closeParens: number[];
  /** ID do tesouro 'numero_grande' ativo na rodada, se houver */
  activeBigNumberTreasureId: string | null;
  /** ID da carta de número revelada que está sendo substituída pelo 'numero_grande' */
  replacedNumberCardId: string | null;
  /** ID do tesouro 'potenciacao' ativo na rodada, se houver */
  activePowerTreasureId: string | null;
  /** ID da carta de número da expressão que recebe o expoente ² */
  powerTargetNumberId: string | null;
  /** ID do tesouro 'dobro' ativo na rodada, se houver */
  activeDoubleTreasureId: string | null;
}

export interface DamageCalculation {
  valid: boolean;
  error?: string;
  expressionString: string;
  rawResult: number;
  usedPowerTreasure: boolean;
  powerTargetValue: number | null;
  usedDoubleTreasure: boolean;
  usedBigNumberTreasureValue: number | null;
  flooredBeforeResistance: number;
  triggeredResistance: OperatorSymbol | null;
  finalDamage: number;
}

export interface RoundLogEntry {
  round: number;
  monsterName: string;
  monsterTier: MonsterTier;
  expressionString: string;
  rawResult: number;
  usedPowerTreasure: boolean;
  powerTargetValue: number | null;
  usedDoubleTreasure: boolean;
  usedBigNumberTreasureValue: number | null;
  triggeredResistance: OperatorSymbol | null;
  finalDamage: number;
  monsterHpBefore: number;
  monsterHpAfter: number;
  monsterDefeated: boolean;
  rewardTreasure?: TreasureCard;
}

export type GamePhase =
  | 'setup'
  | 'secret_selection'
  | 'build_expression'
  | 'attack_resolution'
  | 'victory'
  | 'defeat';

export interface GameState {
  phase: GamePhase;
  playerCount: 3 | 4;
  players: Player[];
  currentSelectingPlayerIndex: number;
  privacyMode: boolean;
  numberDeck: NumberCard[];
  numberDiscard: NumberCard[];
  operatorDeck: OperatorCard[];
  operatorDiscard: OperatorCard[];
  currentOperators: OperatorCard[];
  playedNumbers: PlayedNumber[];
  monstersQueue: ActiveMonster[];
  currentMonsterIndex: number;
  tableTreasures: TreasureCard[];
  usedTreasures: TreasureCard[];
  round: number;
  lastAttackSummary: RoundLogEntry | null;
  combatLog: RoundLogEntry[];
  defeatReason: string | null;
}
