import React from 'react';
import { OPERATOR_DISPLAY } from '../../engine/expression';
import type { OperatorSymbol } from '../../types/game';

export interface OperatorCardProps {
  symbol: OperatorSymbol;
  size?: 'sm' | 'md' | 'print';
  selected?: boolean;
  used?: boolean;
  disabled?: boolean;
  resistedByEnemy?: boolean;
  onClick?: () => void;
}

const OP_META: Record<OperatorSymbol, { cls: string; name: string }> = {
  '+': { cls: 'op-card--plus', name: 'Soma' },
  '-': { cls: 'op-card--minus', name: 'Subtração' },
  x: { cls: 'op-card--mul', name: 'Multiplicação' },
  '/': { cls: 'op-card--div', name: 'Divisão' },
};

export const OperatorCard: React.FC<OperatorCardProps> = ({
  symbol,
  size = 'md',
  selected = false,
  used = false,
  disabled = false,
  resistedByEnemy = false,
  onClick,
}) => {
  const meta = OP_META[symbol];
  const display = OPERATOR_DISPLAY[symbol];
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      disabled={onClick ? disabled : undefined}
      onClick={onClick}
      className={[
        'op-card',
        meta.cls,
        size === 'sm' ? 'op-card--sm' : '',
        size === 'print' ? 'op-card--print' : '',
        onClick && !disabled ? 'op-card--clickable' : '',
        selected ? 'op-card--selected' : '',
        used ? 'op-card--used' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      title={`Operador obrigatório: ${meta.name}`}
    >
      <span className="op-card__corner op-card__corner--tl">{display}</span>
      {resistedByEnemy && (
        <span
          className="op-card__res-flag"
          title="Inimigo possui resistência ativa a este operador"
        >
          -50%
        </span>
      )}
      <span className="op-card__symbol">{display}</span>
      <span className="op-card__label">{meta.name}</span>
      <span className="op-card__corner op-card__corner--br">{display}</span>
    </Tag>
  );
};
