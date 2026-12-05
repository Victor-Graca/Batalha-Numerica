import React, { useCallback, useState } from 'react';
import {
  BookOpen,
  Check,
  Eye,
  EyeOff,
  History,
  Home,
  Layers,
  LayoutGrid,
  RotateCcw,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  X,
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
  const [logOpen, setLogOpen] = useState(false);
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
    setLogOpen(false);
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
    activeDoubleTreasureId: string | null;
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
    setLogOpen(false);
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

  // Tela Inicial em tela cheia (sem barra de website)
  if (!gameState) {
    return (
      <div className="app-shell">
        <SetupScreen
          onStartGame={handleStartGame}
          onOpenRules={() => setRulesOpen(true)}
          onOpenGallery={() => setGalleryOpen(true)}
        />
        <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
        <CardGalleryModal open={galleryOpen} onClose={() => setGalleryOpen(false)} />
      </div>
    );
  }

  const isEndgame = gameState.phase === 'victory' || gameState.phase === 'defeat';

  return (
    <div className="app-shell app-shell--match">
      {/* HUD de Mesa (Madeira & Latão) */}
      <header className="hud-bar">
        <div className="hud-bar__left">
          <span className="hud-medallion">
            <Swords size={14} />
            Rodada {gameState.round}
          </span>

          <span
            className={`hud-medallion ${
              remainingAttacks <= 2
                ? 'hud-medallion--danger'
                : remainingAttacks <= 5
                  ? 'hud-medallion--warn'
                  : ''
            }`}
            title="Deck de números não reembaralha. Cada ataque consome 1 carta por jogador."
          >
            <Layers size={14} />
            Deck {gameState.numberDeck.length} • {remainingAttacks} ata.
          </span>
        </div>

        {/* Trilha central de chefes */}
        <div className="hud-bar__center">
          <div className="encounter-track">
            {gameState.monstersQueue.map((monster, idx) => {
              const isDone =
                monster.currentHp === 0 &&
                (idx < gameState.currentMonsterIndex || gameState.phase === 'victory');
              const isCurrent = idx === gameState.currentMonsterIndex && !isDone;
              return (
                <React.Fragment key={monster.definition.id}>
                  <span
                    className={[
                      'encounter-node',
                      isDone ? 'encounter-node--done' : '',
                      isCurrent ? 'encounter-node--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {isDone && <Check size={12} />}
                    {TIER_LABELS[monster.definition.tier]}
                  </span>
                  {idx < gameState.monstersQueue.length - 1 && (
                    <span className="encounter-arrow" aria-hidden="true">
                      ›
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Botões compactos de mesa */}
        <div className="hud-bar__right">
          {!isEndgame && (
            <button
              type="button"
              className={`hud-icon-btn ${gameState.privacyMode ? 'hud-icon-btn--active' : ''}`}
              onClick={handleTogglePrivacy}
              title="Alternar entre Passa-e-Joga oculto e Mãos Visíveis"
            >
              {gameState.privacyMode ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{gameState.privacyMode ? 'Oculto' : 'Visível'}</span>
            </button>
          )}

          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => setLogOpen(true)}
            title="Abrir Registro de Batalha"
          >
            <History size={15} />
            <span>Log</span>
            {gameState.combatLog.length > 0 && (
              <span className="hud-icon-btn__badge">{gameState.combatLog.length}</span>
            )}
          </button>

          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => setGalleryOpen(true)}
            title="Galeria de Cartas"
          >
            <LayoutGrid size={15} />
            <span>Cartas</span>
          </button>

          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => setRulesOpen(true)}
            title="Regras Oficiais"
          >
            <BookOpen size={15} />
            <span>Regras</span>
          </button>

          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => setGameState(null)}
            title="Voltar ao Menu Principal"
          >
            <Home size={15} />
            <span>Menu</span>
          </button>
        </div>
      </header>

      {/* Mesa Principal */}
      <main className="tabletop-main">
        {isEndgame ? (
          <div className="endgame-stage">
            <section
              className="endgame-banner"
              style={{
                borderColor:
                  gameState.phase === 'victory'
                    ? 'rgba(74, 222, 128, 0.78)'
                    : 'rgba(248, 113, 113, 0.78)',
              }}
            >
              <div style={{ marginBottom: '0.75rem' }}>
                {gameState.phase === 'victory' ? (
                  <Trophy size={60} color="#fbbf24" />
                ) : (
                  <Skull size={60} color="#f87171" />
                )}
              </div>

              <h2
                style={{
                  margin: '0 0 0.5rem 0',
                  fontFamily: 'var(--font-display)',
                  fontSize: '2.2rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: gameState.phase === 'victory' ? '#fde047' : '#fca5a5',
                }}
              >
                {gameState.phase === 'victory'
                  ? 'Vitória dos Guerreiros!'
                  : 'Derrota — O Baralho Acabou'}
              </h2>

              <p style={{ margin: '0 auto 1.4rem auto', maxWidth: '54ch', color: '#d6e4dd', lineHeight: 1.55 }}>
                {gameState.phase === 'victory'
                  ? 'O grupo derrotou o Arauto, o Guardião e o Lendário antes que o deck de números terminasse!'
                  : gameState.defeatReason}
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: '0.65rem',
                  marginBottom: '1.75rem',
                }}
              >
                <span className="hud-medallion">Rodadas: {gameState.round}</span>
                <span className="hud-medallion">Dano Total: {totalDamageDealt}</span>
                <span className="hud-medallion">Restaram {gameState.numberDeck.length} cartas</span>
                <span className="hud-medallion">Tesouros: {gameState.usedTreasures.length}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-lg" onClick={handleQuickRematch}>
                  <RotateCcw size={18} />
                  Jogar Novamente
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => setGameState(null)}
                >
                  <Home size={18} />
                  Menu Principal
                </button>
              </div>
            </section>

            <section className="felt-zone">
              <div className="felt-zone__header">
                <h3 className="felt-zone__title">Inimigos da Partida</h3>
              </div>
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
          <div className="tabletop-arena">
            {/* Coluna Esquerda: Carta do Inimigo + Baralhos Empilhados 3D */}
            <aside className="enemy-stage">
              {currentMonster && (
                <div className="enemy-card-spotlight">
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
                </div>
              )}

              <div className="decks-tray">
                <div className="deck-pile">
                  <div className="deck-stack">
                    <CardBack
                      size="sm"
                      subtitle="Números"
                      countBadge={gameState.numberDeck.length}
                    />
                  </div>
                  <div className="deck-pile__meta">
                    Descarte: {gameState.numberDiscard.length}
                  </div>
                </div>

                <div className="deck-pile">
                  <div className="deck-stack">
                    <CardBack
                      size="sm"
                      subtitle="Operadores"
                      countBadge={gameState.operatorDeck.length}
                    />
                  </div>
                  <div className="deck-pile__meta">
                    Descarte: {gameState.operatorDiscard.length} ↻
                  </div>
                </div>
              </div>
            </aside>

            {/* Coluna Direita: Zonas Gravadas do Playmat */}
            <div className="playmat-stage">
              <div className="shared-tray">
                <section className="felt-zone">
                  <div className="felt-zone__header">
                    <h2 className="felt-zone__title">
                      Operadores Obrigatórios ({gameState.currentOperators.length})
                    </h2>
                  </div>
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

                <section className="felt-zone">
                  <div className="felt-zone__header">
                    <h2 className="felt-zone__title">
                      <Sparkles size={15} />
                      Tesouros na Mesa ({gameState.tableTreasures.length})
                    </h2>
                  </div>
                  {gameState.tableTreasures.length === 0 ? (
                    <div className="empty-treasure-mat">
                      <div className="empty-treasure-mat__ghost">
                        <Sparkles size={20} />
                      </div>
                      <span>
                        Derrote o <strong>Arauto</strong> ou o <strong>Guardião</strong> para
                        conquistar um tesouro compartilhado.
                      </span>
                    </div>
                  ) : (
                    <div className="cards-row">
                      {gameState.tableTreasures.map((treasure) => (
                        <TreasureCard key={treasure.id} size="sm" treasure={treasure} />
                      ))}
                    </div>
                  )}
                </section>
              </div>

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
            </div>
          </div>
        )}
      </main>

      {/* Modal do Registro de Batalha (acessível pelo HUD sem poluir a mesa) */}
      {logOpen && (
        <div className="modal-backdrop" onClick={() => setLogOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="panel-title" style={{ margin: 0 }}>
                <History size={18} />
                Registro de Batalha ({gameState.combatLog.length})
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setLogOpen(false)}
              >
                <X size={15} />
                Fechar
              </button>
            </div>

            {gameState.combatLog.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Nenhum ataque realizado nesta partida ainda.
              </p>
            ) : (
              <div className="log-list">
                {gameState.combatLog.map((entry) => (
                  <div key={`${entry.round}-${entry.monsterName}`} className="log-item">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        flexWrap: 'wrap',
                      }}
                    >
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
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {entry.triggeredResistance && (
                        <span style={{ color: '#fca5a5', marginRight: '0.5rem' }}>
                          Resistência [{OPERATOR_DISPLAY[entry.triggeredResistance]}] (-50%)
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
                      {entry.usedDoubleTreasure && (
                        <span style={{ color: '#fda4af', marginRight: '0.5rem' }}>
                          Tesouro ×2
                        </span>
                      )}
                      {entry.monsterDefeated && (
                        <span style={{ color: '#4ade80', fontWeight: 700 }}>
                          Derrotado!
                          {entry.rewardTreasure ? ` (+ ${entry.rewardTreasure.name})` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
      <CardGalleryModal open={galleryOpen} onClose={() => setGalleryOpen(false)} />
    </div>
  );
};
