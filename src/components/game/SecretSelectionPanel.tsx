import React, { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Lock, Sparkles } from 'lucide-react';
import type { GameState } from '../../types/game';
import { CardBack } from '../cards/CardBack';
import { NumberCard } from '../cards/NumberCard';

interface SecretSelectionPanelProps {
  state: GameState;
  onSelectCard: (playerId: string, cardId: string) => void;
  onRevealAll: () => void;
}

export const SecretSelectionPanel: React.FC<SecretSelectionPanelProps> = ({
  state,
  onSelectCard,
  onRevealAll,
}) => {
  const [handRevealedForPlayerId, setHandRevealedForPlayerId] = useState<string | null>(null);

  const allSelected = state.playedNumbers.length === state.playerCount;
  const activePlayer =
    !allSelected && state.currentSelectingPlayerIndex < state.players.length
      ? state.players[state.currentSelectingPlayerIndex]
      : null;

  useEffect(() => {
    setHandRevealedForPlayerId(null);
  }, [activePlayer?.id, state.round, state.privacyMode]);

  return (
    <section className="felt-zone felt-zone--altar">
      <div className="felt-zone__header">
        <h2 className="felt-zone__title">
          <Lock size={15} />
          Escolha Secreta — Em Silêncio
        </h2>
        <span className="stat-pill">
          {state.playedNumbers.length} / {state.playerCount} na mesa
        </span>
      </div>

      {/* Cartas jogadas fechadas sobre o feltro */}
      <div className="table-facedown-mat">
        <span className="table-facedown-mat__label">Cartas Fechadas na Mesa</span>
        <div className="cards-row" style={{ justifyContent: 'center' }}>
          {state.players.map((player) => {
            const hasPlayed = state.playedNumbers.some((p) => p.playerId === player.id);
            return (
              <div
                key={player.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                {hasPlayed ? (
                  <CardBack size="sm" />
                ) : (
                  <div className="empty-slot empty-slot--num">
                    <span>Fechada</span>
                  </div>
                )}
                <span className="card-player-caption" title={player.name}>
                  {player.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Todos jogaram -> Revelação simultânea */}
      {allSelected ? (
        <div className="hand-stage hand-stage--reveal">
          <CheckCircle2 size={36} color="#4ade80" />
          <div>
            <h3 className="hand-stage__title">Todas as Cartas na Mesa!</h3>
            <p className="hand-stage__sub">
              Virem todas ao mesmo tempo para liberar a conversa e montar a expressão.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-xl" onClick={onRevealAll}>
            <Sparkles size={20} />
            Revelar Cartas!
          </button>
        </div>
      ) : state.privacyMode && activePlayer ? (
        handRevealedForPlayerId !== activePlayer.id ? (
          <div className="hand-stage">
            <EyeOff size={32} color="#f3ce74" />
            <div>
              <h3 className="hand-stage__title">Vez de {activePlayer.name}</h3>
              <p className="hand-stage__sub">
                Garanta que os outros jogadores não estão olhando a tela.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => setHandRevealedForPlayerId(activePlayer.id)}
            >
              <Eye size={18} />
              Ver Minha Mão
            </button>
          </div>
        ) : (
          <div className="hand-stage" style={{ borderColor: 'rgba(125, 211, 252, 0.65)' }}>
            <div>
              <h3 className="hand-stage__title" style={{ color: '#bae6fd' }}>
                Mão de {activePlayer.name}
              </h3>
              <p className="hand-stage__sub">Clique em 1 carta para baixá-la fechada na mesa.</p>
            </div>

            <div className="hand-fan">
              {activePlayer.hand.map((card) => (
                <div key={card.id} className="hand-fan__item">
                  <NumberCard
                    value={card.value}
                    onClick={() => onSelectCard(activePlayer.id, card.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        )
      ) : (
        <div className="quick-hands-grid">
          {state.players.map((player) => {
            const alreadyPlayed = state.playedNumbers.some((p) => p.playerId === player.id);
            return (
              <div
                key={player.id}
                className={`quick-hand-seat ${alreadyPlayed ? 'quick-hand-seat--done' : ''}`}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    marginBottom: '0.6rem',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  <span
                    title={player.name}
                    style={{
                      fontFamily: 'var(--font-display)',
                      color: '#f5df9e',
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {player.name}
                  </span>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      flexShrink: 0,
                      color: alreadyPlayed ? '#4ade80' : '#fbbf24',
                    }}
                  >
                    {alreadyPlayed ? 'Pronto ✓' : 'Escolha 1'}
                  </span>
                </div>
                <div className="hand-fan" style={{ padding: '0.25rem 0', gap: '0.75rem' }}>
                  {player.hand.map((card) => (
                    <div key={card.id} className={alreadyPlayed ? '' : 'hand-fan__item'}>
                      <NumberCard
                        size="sm"
                        value={card.value}
                        disabled={alreadyPlayed}
                        onClick={() => onSelectCard(player.id, card.id)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
