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

  // Sempre voltar ao estado oculto quando muda o jogador ativo no modo privacidade
  useEffect(() => {
    setHandRevealedForPlayerId(null);
  }, [activePlayer?.id, state.round, state.privacyMode]);

  return (
    <section className="panel">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
          marginBottom: '0.85rem',
        }}
      >
        <h2 className="panel-title" style={{ margin: 0 }}>
          <Lock size={16} />
          Fase 1 — Escolha Secreta (Em Silêncio!)
        </h2>
        <span className="stat-pill">
          Cartas fechadas na mesa: {state.playedNumbers.length} / {state.playerCount}
        </span>
      </div>

      <p style={{ margin: '0 0 1rem 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
        Observe a resistência do inimigo e os operadores sorteados acima. Cada jogador escolhe{' '}
        <strong>1 carta de número</strong> em silêncio e a joga fechada. Ninguém pode revelar ou
        combinar os números antes da revelação simultânea.
      </p>

      {/* Cartas já jogadas fechadas na mesa */}
      <div
        style={{
          marginBottom: '1.1rem',
          padding: '0.85rem',
          borderRadius: '12px',
          background: 'rgba(9,13,22,0.55)',
          border: '1px solid rgba(226,182,89,0.22)',
        }}
      >
        <div
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
            color: 'var(--gold)',
            marginBottom: '0.65rem',
          }}
        >
          Mesa de Cartas Fechadas
        </div>
        <div className="cards-row">
          {state.players.map((player) => {
            const hasPlayed = state.playedNumbers.some((p) => p.playerId === player.id);
            return (
              <div
                key={player.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                {hasPlayed ? (
                  <CardBack size="sm" />
                ) : (
                  <div className="empty-slot empty-slot--num">
                    <span>Aguardando</span>
                    <span style={{ fontSize: '0.68rem', opacity: 0.75, marginTop: 4 }}>
                      carta fechada
                    </span>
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

      {/* Todos já escolheram -> Revelar simultaneamente */}
      {allSelected ? (
        <div className="privacy-gate">
          <CheckCircle2 size={32} color="#22c55e" />
          <div>
            <h3 style={{ margin: '0 0 0.3rem 0', fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
              Todos os {state.playerCount} guerreiros jogaram suas cartas!
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Prontos para virar todas as cartas ao mesmo tempo e montar a expressão matemática?
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={onRevealAll}>
            <Sparkles size={18} />
            Revelar Cartas Simultaneamente
          </button>
        </div>
      ) : state.privacyMode && activePlayer ? (
        /* Modo Passa-e-Joga com privacidade */
        handRevealedForPlayerId !== activePlayer.id ? (
          <div className="privacy-gate">
            <EyeOff size={30} color="#e2b659" />
            <div>
              <h3 style={{ margin: '0 0 0.3rem 0', fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
                Vez de {activePlayer.name}
              </h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Certifique-se de que os outros jogadores não estão olhando a tela.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setHandRevealedForPlayerId(activePlayer.id)}
            >
              <Eye size={16} />
              Mostrar Mão de {activePlayer.name}
            </button>
          </div>
        ) : (
          <div className="privacy-gate" style={{ borderColor: 'rgba(56,189,248,0.55)' }}>
            <div>
              <h3 style={{ margin: '0 0 0.25rem 0', fontFamily: 'var(--font-display)', color: '#7dd3fc' }}>
                Mão de {activePlayer.name}
              </h3>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Clique em uma carta de número para jogá-la virada para baixo na mesa:
              </p>
            </div>

            <div className="cards-row" style={{ justifyContent: 'center' }}>
              {activePlayer.hand.map((card) => (
                <NumberCard
                  key={card.id}
                  value={card.value}
                  onClick={() => onSelectCard(activePlayer.id, card.id)}
                />
              ))}
            </div>
          </div>
        )
      ) : (
        /* Modo Teste Rápido (todas as mãos visíveis) */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {state.players.map((player) => {
            const alreadyPlayed = state.playedNumbers.some((p) => p.playerId === player.id);
            return (
              <div
                key={player.id}
                style={{
                  padding: '0.75rem',
                  borderRadius: '12px',
                  background: 'rgba(9,13,22,0.65)',
                  border: alreadyPlayed
                    ? '1px solid rgba(34,197,94,0.45)'
                    : '1px solid rgba(226,182,89,0.35)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    marginBottom: '0.55rem',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                  }}
                >
                  <span
                    title={player.name}
                    style={{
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
                      fontSize: '0.72rem',
                      flexShrink: 0,
                      color: alreadyPlayed ? '#4ade80' : '#fbbf24',
                    }}
                  >
                    {alreadyPlayed ? 'Carta escolhida ✓' : 'Escolha 1'}
                  </span>
                </div>
                <div className="cards-row" style={{ justifyContent: 'center' }}>
                  {player.hand.map((card) => (
                    <NumberCard
                      key={card.id}
                      size="sm"
                      value={card.value}
                      disabled={alreadyPlayed}
                      onClick={() => onSelectCard(player.id, card.id)}
                    />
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
