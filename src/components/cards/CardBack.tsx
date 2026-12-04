import React from 'react';

export interface CardBackProps {
  size?: 'sm' | 'md' | 'lg' | 'print';
  subtitle?: string;
  countBadge?: number;
  className?: string;
  onClick?: () => void;
}

/**
 * Verso oficial unificado das cartas de "Batalha Numérica".
 * Reutilizado nos decks, mãos ocultas e cartas jogadas fechadas na mesa.
 */
export const CardBack: React.FC<CardBackProps> = ({
  size = 'md',
  subtitle,
  countBadge,
  className = '',
  onClick,
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`card-back card-back--${size} ${className}`}
      aria-label={subtitle ? `Carta fechada: ${subtitle}` : 'Carta fechada Batalha Numérica'}
    >
      <div className="card-back__corners" aria-hidden="true">
        <div className="card-back__corner-row">
          <span>+</span>
          <span>−</span>
        </div>
        <div className="card-back__corner-row">
          <span>×</span>
          <span>÷</span>
        </div>
      </div>

      <div className="card-back__medallion">
        <span className="card-back__title">Batalha</span>
        <div className="card-back__divider" />
        <span className="card-back__title">Numérica</span>
      </div>

      {subtitle && (
        <div className="card-back__sub" title={subtitle}>
          {subtitle}
        </div>
      )}
      {countBadge !== undefined && <span className="card-back__count">{countBadge}</span>}
    </Tag>
  );
};
