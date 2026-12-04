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
      className="panel"
      style={{
        borderColor: summary.monsterDefeated
          ? 'rgba(34, 197, 94, 0.65)'
          : 'rgba(226, 182, 89, 0.5)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 className="panel-title" style={{ margin: 0 }}>
          {summary.monsterDefeated ? (
            <>
              <Skull size={18} color="#4ade80" />
              {summary.monsterName} foi derrotado!
            </>
          ) : (
            <>
              <Swords size={18} />
              Resultado do Ataque — Rodada {summary.round}
            </>
          )}
        </h2>
        <span className="stat-pill">
          HP: {summary.monsterHpBefore} → {summary.monsterHpAfter}
        </span>
      </div>

      <div
        style={{
          padding: '1rem',
          borderRadius: '12px',
          background: 'rgba(9,13,22,0.7)',
          border: '1px solid rgba(148,163,184,0.2)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.07em' }}>
            Expressão Fechada
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginTop: '0.2rem' }}>
            {summary.expressionString}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '0.45rem', fontSize: '0.8rem', color: '#cbd5e1' }}>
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
                • Tesouro Número Grande ({summary.usedBigNumberTreasureValue})
              </span>
            )}
            {summary.usedPowerTreasure && (
              <span style={{ color: '#fde047' }}>
                • Tesouro Potenciação (
                {summary.powerTargetValue !== null ? `${summary.powerTargetValue}²` : 'n²'})
              </span>
            )}
            {summary.usedDoubleTreasure && (
              <span style={{ color: '#fda4af' }}>• Tesouro Dobro (×2)</span>
            )}
            {summary.triggeredResistance && (
              <span style={{ color: '#fca5a5', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <ShieldAlert size={14} />
                Resistência [{OPERATOR_DISPLAY[summary.triggeredResistance]}] disparou (-50%) e foi gasta!
              </span>
            )}
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Dano Causado
          </div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.4rem',
              fontWeight: 800,
              color: summary.finalDamage > 0 ? 'var(--gold-bright)' : '#94a3b8',
              lineHeight: 1,
            }}
          >
            {summary.finalDamage}
          </div>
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
          className={`btn btn-lg ${willLoseOnDraw ? 'btn-danger' : 'btn-primary'}`}
          onClick={onContinue}
        >
          {willLoseOnDraw
            ? 'Verificar Compra de Cartas'
            : summary.monsterDefeated
              ? 'Avançar para o Próximo Inimigo'
              : 'Comprar Cartas e Próxima Rodada'}
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
};
