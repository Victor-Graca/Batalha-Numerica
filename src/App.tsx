import React, { useCallback, useState } from 'react';
import {
  BookOpen,
  Eye,
  EyeOff,
  History,
  Layers,
  LayoutGrid,
  Printer,
  RotateCcw,
  Skull,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { CardBack } from './components/cards/CardBack';
import { MonsterCardFrame } from './components/cards/MonsterCardFrame';
import { OperatorCard } from './components/cards/OperatorCard';
import { TreasureCard } from './components/cards/TreasureCard';
import { AttackResolutionPanel } from './components/game/AttackResolutionPanel';
import { ExpressionBuilder } from './components/game/ExpressionBuilder';
import { SecretSelectionPanel } from './components/game/SecretSelectionPanel';
import { SetupScreen } from './components/game/SetupScreen';
import { CardGalleryModal } from './components/modals/CardGalleryModal';
import { PrintSheetsModal } from './components/modals/PrintSheetsModal';
import { RulesModal } from './components/modals/RulesModal';
import { TIER_LABELS } from './data/monsters';
import { OPERATOR_DISPLAY } from './engine/expression';
import {
  advanceAfterAttack,
  executeAttack,
  getRemainingAttacks,
  revealPlayedCards,
  selectSecretNumberCard,
  startNewGame,
} from './engine/gameEngine';
import type { GameState, OperatorSymbol } from './types/game';

export const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [liveResistanceTrigger, setLiveResistanceTrigger] = useState<OperatorSymbol | null>(
    null,
  );
  const [monsterHitAnim, setMonsterHitAnim] = useState(false);

  const handleStartGame = (config: {
    playerCount: 3 | 4;
    playerNames: string[];
    privacyMode: boolean;
  }) => {
    setLiveResistanceTrigger(null);
    setGameState(startNewGame(config));
  };

  const handleSelectSecretCard = (playerId: string, cardId: string) => {
    setGameState((prev) => (prev ? selectSecretNumberCard(prev, playerId, cardId) : prev));
  };

  const handleRevealAll = () => {
    setGameState((prev) => (prev ? revealPlayedCards(prev) : prev));
  };

  const handleLiveResistanceChange = useCallback((op: OperatorSymbol | null) => {
    setLiveResistanceTrigger(op);
  }, []);

  const handleExecuteAttack = (payload: {
    orderedNumberIds: string[];
    orderedOperatorIds: string[];
    openParens: number[];
    closeParens: number[];
    activeBigNumberTreasureId: string | null;
    replacedNumberCardId: string | null;
    activePowerTreasureId: string | null;
    powerTargetNumberId: string | null;
  }) => {
    setLiveResistanceTrigger(null);
    setGameState((prev) => {
      if (!prev) return prev;
      const { nextState, calculation } = executeAttack(prev, payload);
      if (calculation.valid && calculation.finalDamage > 0) {
        setMonsterHitAnim(true);
        window.setTimeout(() => setMonsterHitAnim(false), 460);
      }
      return nextState;
    });
  };

  const handleAdvanceRound = () => {
    setGameState((prev) => (prev ? advanceAfterAttack(prev) : prev));
  };

  const handleTogglePrivacy = () => {
    setGameState((prev) => (prev ? { ...prev, privacyMode: !prev.privacyMode } : prev));
  };

  const handleQuickRematch = () => {
    if (!gameState) return;
    setLiveResistanceTrigger(null);
    setGameState(
      startNewGame({
        playerCount: gameState.playerCount,
        playerNames: gameState.players.map((p) => p.name),
        privacyMode: gameState.privacyMode,
      }),
    );
  };

  const remainingAttacks = gameState
    ? getRemainingAttacks(gameState.numberDeck.length, gameState.playerCount)
    : 0;

  const currentMonster = gameState
    ? gameState.monstersQueue[gameState.currentMonsterIndex]
    : null;

  const activeResistancesSet = new Set(
    currentMonster
      ? currentMonster.resistances.filter((r) => !r.used).map((r) => r.operator)
      : [],
  );

  const totalDamageDealt = gameState
    ? gameState.combatLog.reduce((acc, entry) => acc + entry.finalDamage, 0)
    : 0;

  return (
    <div className="app-shell">
      {/* Barra Superior */}
      <header className="topbar no-print">
        <div className="topbar__brand">
          <Swords size={20} color="#e2b659" />
          <h1 className="topbar__title">Batalha Numérica</h1>
        </div>

        <div className="topbar__actions">
          {gameState && (
            <>
              <span className="stat-pill">Rodada {gameState.round}</span>
              <span
                className={`stat-pill ${
                  remainingAttacks <= 2
                    ? 'stat-pill--danger'
                    : remainingAttacks <= 5
                      ? 'stat-pill--warn'
                      : ''
                }`}
                title="Deck de números não reembaralha. Cada ataque após o qual todos compram consome N cartas."
              >
                <Layers size={14} />
                Deck: {gameState.numberDeck.length} ({remainingAttacks} ata. máx.)
              </span>

              {(gameState.phase === 'secret_selection' ||
                gameState.phase === 'build_expression') && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleTogglePrivacy}
                  title="Alternar entre tela de privacidade passa-e-joga e mãos visíveis para teste rápido"
                >
                  {gameState.privacyMode ? <EyeOff size={14} /> : <Eye size={14} />}
                  {gameState.privacyMode ? 'Privacidade ON' : 'Mãos Visíveis'}
                </button>
              )}
            </>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setPrintOpen(true)}
          >
            <Printer size={14} />
            Imprimir (A4)
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setGalleryOpen(true)}
          >
            <LayoutGrid size={14} />
            Galeria / Frame
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setRulesOpen(true)}
          >
            <BookOpen size={14} />
            Regras
          </button>

          {gameState && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setGameState(null)}
            >
              <RotateCcw size={14} />
              Menu Inicial
            </button>
          )}
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="main-content no-print">
        {!gameState ? (
          <SetupScreen
            onStartGame={handleStartGame}
            onOpenRules={() => setRulesOpen(true)}
            onOpenGallery={() => setGalleryOpen(true)}
            onOpenPrint={() => setPrintOpen(true)}
          />
        ) : gameState.phase === 'victory' || gameState.phase === 'defeat' ? (
          /* Tela de Vitória ou Derrota */
          <div className="setup-container">
            <section
              className="panel"
              style={{
                textAlign: 'center',
                padding: '2.2rem 1.5rem',
                borderColor:
                  gameState.phase === 'victory'
                    ? 'rgba(34, 197, 94, 0.7)'
                    : 'rgba(239, 68, 68, 0.7)',
              }}
            >
              <div style={{ marginBottom: '0.75rem' }}>
                {gameState.phase === 'victory' ? (
                  <Trophy size={54} color="#fbbf24" />
                ) : (
                  <Skull size={54} color="#f87171" />
                )}
              </div>

              <h2
                style={{
                  margin: '0 0 0.5rem 0',
                  fontFamily: 'var(--font-display)',
                  fontSize: '2rem',
                  color: gameState.phase === 'victory' ? '#fde047' : '#fca5a5',
                }}
              >
                {gameState.phase === 'victory'
                  ? 'Vitória dos Guerreiros!'
                  : 'Derrota — O Deck de Números Acabou'}
              </h2>

              <p style={{ margin: '0 auto 1.4rem auto', maxWidth: '58ch', color: '#cbd5e1', lineHeight: 1.55 }}>
                {gameState.phase === 'victory'
                  ? 'O grupo derrotou a Criatura, o Guardião e a Entidade Lendária antes que o deck de números terminasse!'
                  : gameState.defeatReason}
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: '0.7rem',
                  marginBottom: '1.6rem',
                }}
              >
                <span className="stat-pill">Rodadas jogadas: {gameState.round}</span>
                <span className="stat-pill">Dano total: {totalDamageDealt}</span>
                <span className="stat-pill">
                  Cartas restantes no deck: {gameState.numberDeck.length}
                </span>
                <span className="stat-pill">
                  Tesouros usados: {gameState.usedTreasures.length}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-lg" onClick={handleQuickRematch}>
                  <RotateCcw size={18} />
                  Jogar Novamente (Mesmo Grupo)
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => setGameState(null)}
                >
                  Voltar à Configuração
                </button>
              </div>
            </section>

            {/* Seres enfrentados */}
            <section className="panel">
              <h3 className="panel-title">Seres Mitológicos da Partida</h3>
              <div className="gallery-grid">
                {gameState.monstersQueue.map((m) => (
                  <MonsterCardFrame
                    key={m.definition.id}
                    size="sm"
                    name={m.definition.name}
                    tier={m.definition.tier}
                    mythology={m.definition.mythologyName}
                    imageSrc={m.definition.imageSrc}
                    placeholderEmblem={m.definition.placeholderEmblem}
                    mythologyAccent={m.definition.mythologyAccent}
                    hp={m.currentHp}
                    maxHp={m.maxHp}
                    resistances={m.resistances}
                    lore={m.definition.lore}
                  />
                ))}
              </div>
            </section>
          </div>
        ) : (
          /* Mesa Principal do Jogo */
          <div className="board-grid">
            {/* Coluna Esquerda: Progressão + Carta do Monstro + Decks */}
            <aside className="boss-column">
              <div className="boss-stepper">
                {gameState.monstersQueue.map((monster, idx) => {
                  const isDone = monster.currentHp === 0 && idx < gameState.currentMonsterIndex;
                  const isCurrent = idx === gameState.currentMonsterIndex;
                  return (
                    <div
                      key={monster.definition.id}
                      className={[
                        'boss-step',
                        isDone ? 'boss-step--done' : '',
                        isCurrent ? 'boss-step--active' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {idx + 1}. {TIER_LABELS[monster.definition.tier]}
                    </div>
                  );
                })}
              </div>

              {currentMonster && (
                <MonsterCardFrame
                  name={currentMonster.definition.name}
                  tier={currentMonster.definition.tier}
                  mythology={currentMonster.definition.mythologyName}
                  imageSrc={currentMonster.definition.imageSrc}
                  placeholderEmblem={currentMonster.definition.placeholderEmblem}
                  mythologyAccent={currentMonster.definition.mythologyAccent}
                  hp={currentMonster.currentHp}
                  maxHp={currentMonster.maxHp}
                  resistances={currentMonster.resistances}
                  lore={currentMonster.definition.lore}
                  willTriggerResistance={
                    gameState.phase === 'build_expression' ? liveResistanceTrigger : null
                  }
                  isTakingDamage={monsterHitAnim}
                />
              )}

              {/* Decks na mesa com o verso oficial de Batalha Numérica */}
              <div className="panel" style={{ width: '100%' }}>
                <h2 className="panel-title">
                  <Layers size={15} />
                  Baralhos da Mesa
                </h2>
                <div style={{ display: 'flex', justifyContent: 'space-around', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'center' }}>
                    <CardBack
                      size="sm"
                      subtitle="Números"
                      countBadge={gameState.numberDeck.length}
                    />
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                      Descarte: {gameState.numberDiscard.length} (fixo)
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <CardBack
                      size="sm"
                      subtitle="Operadores"
                      countBadge={gameState.operatorDeck.length}
                    />
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                      Descarte: {gameState.operatorDiscard.length} (gira)
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* Coluna Direita: Operadores + Tesouros + Área de Ação + Histórico */}
            <div className="play-column">
              <div className="table-strip">
                {/* Operadores sorteados da rodada (visíveis para todos desde o início) */}
                <section className="panel">
                  <h2 className="panel-title">
                    Operadores da Rodada ({gameState.currentOperators.length} obrigatórios)
                  </h2>
                  <div className="cards-row">
                    {gameState.currentOperators.map((op) => (
                      <OperatorCard
                        key={op.id}
                        size="sm"
                        symbol={op.symbol}
                        resistedByEnemy={activeResistancesSet.has(op.symbol)}
                      />
                    ))}
                  </div>
                </section>

                {/* Tesouros no centro da mesa */}
                <section className="panel">
                  <h2 className="panel-title">
                    <Sparkles size={15} />
                    Tesouros no Centro da Mesa ({gameState.tableTreasures.length})
                  </h2>
                  {gameState.tableTreasures.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                      Nenhum tesouro na mesa ainda. Ao derrotar a <strong>Criatura</strong> ou o{' '}
                      <strong>Guardião</strong>, o grupo recebe uma carta de Tesouro compartilhada.
                    </p>
                  ) : (
                    <div className="cards-row">
                      {gameState.tableTreasures.map((treasure) => (
                        <TreasureCard key={treasure.id} size="sm" treasure={treasure} />
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Painel da Fase Atual */}
              {gameState.phase === 'secret_selection' && (
                <SecretSelectionPanel
                  state={gameState}
                  onSelectCard={handleSelectSecretCard}
                  onRevealAll={handleRevealAll}
                />
              )}

              {gameState.phase === 'build_expression' && (
                <ExpressionBuilder
                  state={gameState}
                  onLiveResistanceChange={handleLiveResistanceChange}
                  onAttack={handleExecuteAttack}
                />
              )}

              {gameState.phase === 'attack_resolution' && (
                <AttackResolutionPanel
                  state={gameState}
                  onContinue={handleAdvanceRound}
                />
              )}

              {/* Histórico de Combate */}
              <section className="panel">
                <h2 className="panel-title">
                  <History size={15} />
                  Registro de Batalha ({gameState.combatLog.length})
                </h2>
                {gameState.combatLog.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Nenhum ataque realizado ainda.
                  </p>
                ) : (
                  <div className="log-list">
                    {gameState.combatLog.map((entry) => (
                      <div key={`${entry.round}-${entry.monsterName}`} className="log-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span>
                            <strong style={{ color: 'var(--gold-bright)' }}>
                              Rodada {entry.round}
                            </strong>{' '}
                            vs {entry.monsterName} —{' '}
                            <code style={{ fontFamily: 'var(--font-mono)', color: '#fff' }}>
                              {entry.expressionString}
                            </code>
                          </span>
                          <strong style={{ color: entry.finalDamage > 0 ? '#4ade80' : '#94a3b8' }}>
                            −{entry.finalDamage} HP (restou {entry.monsterHpAfter})
                          </strong>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          {entry.triggeredResistance && (
                            <span style={{ color: '#fca5a5', marginRight: '0.5rem' }}>
                              Resistência [{OPERATOR_DISPLAY[entry.triggeredResistance]}] ativada (-50%)
                            </span>
                          )}
                          {entry.usedBigNumberTreasureValue && (
                            <span style={{ color: '#fde047', marginRight: '0.5rem' }}>
                              Tesouro #{entry.usedBigNumberTreasureValue}
                            </span>
                          )}
                          {entry.usedPowerTreasure && (
                            <span style={{ color: '#fde047', marginRight: '0.5rem' }}>
                              Tesouro x²
                            </span>
                          )}
                          {entry.monsterDefeated && (
                            <span style={{ color: '#4ade80', fontWeight: 700 }}>
                              Inimigo derrotado!
                              {entry.rewardTreasure ? ` (+ ${entry.rewardTreasure.name})` : ''}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
      <CardGalleryModal open={galleryOpen} onClose={() => setGalleryOpen(false)} />
      <PrintSheetsModal open={printOpen} onClose={() => setPrintOpen(false)} />
    </div>
  );
};
