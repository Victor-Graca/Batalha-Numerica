import React from 'react';
import { ArrowRight, ShieldAlert, Skull, Sparkles, Swords } from 'lucide-react';
import { TIER_LABELS } from '../../data/monsters';
import { OPERATOR_DISPLAY } from '../../engine/expression';
import type { GameState } from '../../types/game';
import { TreasureCard } from '../cards/TreasureCard';

interface AttackResolutionPanelProps {
  state: GameState;
  onContinue: () => void;
}

export const AttackResolutionPanel: React.FC<AttackResolutionPanelProps> = ({
  state,
  onContinue,
}) => {
  const summary = state.lastAttackSummary;
  if (!summary) return null;

  const nextMonster = summary.monsterDefeated
    ? state.monstersQueue[state.currentMonsterIndex + 1]
    : null;

  const willLoseOnDraw = state.numberDeck.length < state.playerCount;

  return (
    <section
      className="felt-zone felt-zone--altar"
      style={{
        borderColor: summary.monsterDefeated
          ? 'rgba(74, 222, 128, 0.72)'
          : 'rgba(217, 167, 74, 0.58)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}
    >
      <div className="felt-zone__header" style={{ marginBottom: 0 }}>
        <h2 className="felt-zone__title">
          {summary.monsterDefeated ? (
            <>
              <Skull size={18} color="#4ade80" />
              {summary.monsterName} foi derrotado!
            </>
          ) : (
            <>
              <Swords size={18} />
              Impacto — Rodada {summary.round}
            </>
          )}
        </h2>
        <span className="hud-medallion">
          HP: {summary.monsterHpBefore} → {summary.monsterHpAfter}
        </span>
      </div>

      <div className="action-dock">
        <div style={{ flex: '1 1 260px' }}>
          <div style={{ fontSize: '0.68rem', fontFamily: 'var(--font-display)', textTransform: 'uppercase', color: '#cfa655', letterSpacing: '0.08em' }}>
            Expressão Fechada
          </div>
          <div className="damage-preview__expr" style={{ marginTop: '0.2rem' }}>
            {summary.expressionString}
          </div>
          <div className="damage-preview__breakdown">
            <span>
              Resultado bruto:{' '}
              <strong>
                {Number.isInteger(summary.rawResult)
                  ? summary.rawResult
                  : summary.rawResult.toFixed(2)}
              </strong>
            </span>
            {summary.usedBigNumberTreasureValue && (
              <span style={{ color: '#fde047' }}>
                • Número Grande ({summary.usedBigNumberTreasureValue})
              </span>
            )}
            {summary.usedPowerTreasure && (
              <span style={{ color: '#fde047' }}>
                • Potenciação (
                {summary.powerTargetValue !== null ? `${summary.powerTargetValue}²` : 'n²'})
              </span>
            )}
            {summary.usedDoubleTreasure && (
              <span style={{ color: '#fda4af' }}>• Dobro (×2)</span>
            )}
            {summary.triggeredResistance && (
              <span style={{ color: '#fca5a5', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <ShieldAlert size={14} />
                Resistência [{OPERATOR_DISPLAY[summary.triggeredResistance]}] (-50%) gasta!
              </span>
            )}
          </div>
        </div>

        <div className="damage-badge">
          <span className="damage-badge__label">Dano</span>
          <span
            className="damage-badge__value"
            style={{ color: summary.finalDamage > 0 ? '#fde68a' : '#94a3b8' }}
          >
            {summary.finalDamage}
          </span>
        </div>
      </div>

      {/* Tesouro conquistado */}
      {summary.rewardTreasure && (
        <div
          style={{
            padding: '0.9rem',
            borderRadius: '12px',
            background: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.5)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#fde047', fontWeight: 700, fontSize: '0.88rem' }}>
              <Sparkles size={16} />
              Tesouro Conquistado para a Mesa!
            </div>
            <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.82rem', color: '#fef3c7', maxWidth: '46ch' }}>
              O tesouro fica no centro da mesa à disposição do grupo inteiro e pode ser anunciado
              junto com qualquer expressão futura.
            </p>
            {nextMonster && (
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.82rem', color: '#cbd5e1' }}>
                Próximo desafio:{' '}
                <strong>
                  {nextMonster.definition.name} ({TIER_LABELS[nextMonster.definition.tier]} —{' '}
                  {nextMonster.maxHp} HP)
                </strong>
              </p>
            )}
          </div>
          <TreasureCard treasure={summary.rewardTreasure} />
        </div>
      )}

      {willLoseOnDraw && (
        <div
          style={{
            padding: '0.75rem 0.9rem',
            borderRadius: '10px',
            background: 'rgba(127, 29, 29, 0.45)',
            border: '1px solid rgba(248, 113, 113, 0.6)',
            color: '#fecaca',
            fontSize: '0.84rem',
          }}
        >
          <strong>Atenção:</strong> Restam apenas {state.numberDeck.length} carta(s) no deck de
          números, mas {state.playerCount} jogadores precisam comprar uma carta após este ataque.
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          className={`btn btn-xl ${willLoseOnDraw ? 'btn-danger' : 'btn-primary'}`}
          onClick={onContinue}
        >
          {willLoseOnDraw
            ? 'Verificar Baralho'
            : summary.monsterDefeated
              ? 'Próximo Inimigo'
              : 'Próxima Rodada'}
          <ArrowRight size={20} />
        </button>
      </div>
    </section>
  );
};
