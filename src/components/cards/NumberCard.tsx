import React from 'react';
import { CardBack } from './CardBack';

export interface NumberCardProps {
  value: number;
  label?: string;
  size?: 'sm' | 'md' | 'print';
  faceDown?: boolean;
  faceDownSubtitle?: string;
  isTreasure?: boolean;
  squared?: boolean;
  selected?: boolean;
  used?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export const NumberCard: React.FC<NumberCardProps> = ({
  value,
  label,
  size = 'md',
  faceDown = false,
  faceDownSubtitle,
  isTreasure = false,
  squared = false,
  selected = false,
  used = false,
  disabled = false,
  onClick,
}) => {
  if (faceDown) {
    return (
      <CardBack
        size={size === 'print' ? 'print' : size === 'sm' ? 'sm' : 'md'}
        subtitle={faceDownSubtitle ?? label}
      />
    );
  }

  const isRare = !isTreasure && (value === 1 || value === 10);
  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      disabled={onClick ? disabled : undefined}
      onClick={onClick}
      className={[
        'num-card',
        size === 'sm' ? 'num-card--sm' : '',
        size === 'print' ? 'num-card--print' : '',
        onClick && !disabled ? 'num-card--clickable' : '',
        selected ? 'num-card--selected' : '',
        used ? 'num-card--used' : '',
        isRare ? 'num-card--rare' : '',
        isTreasure ? 'num-card--treasure' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      title={label ? `${value} — ${label}` : undefined}
    >
      <span className="num-card__corner num-card__corner--tl">{value}</span>
      {squared && (
        <span
          className="num-card__power-badge"
          title={`Tesouro Potenciação ativo: ${value}² = ${value * value}`}
        >
          ²
        </span>
      )}
      <span className="num-card__value">
        {value}
        {squared && <sup style={{ fontSize: '0.52em', color: '#b45309' }}>2</sup>}
      </span>
      <span className="num-card__corner num-card__corner--br">{value}</span>
      {label && (
        <span className="num-card__tag" title={label}>
          {label}
        </span>
      )}
    </Tag>
  );
};
