import React from 'react';
import { Crown, Sparkles, Zap } from 'lucide-react';
import type { TreasureCard as TreasureCardData, TreasureType } from '../../types/game';

export interface TreasureCardProps {
  treasure: TreasureCardData;
  size?: 'sm' | 'md' | 'print';
  active?: boolean;
  canActivate?: boolean;
  onToggle?: () => void;
  actionLabel?: string;
}

const RelicCrestSvg: React.FC<{ type: TreasureType }> = ({ type }) => {
  if (type === 'potenciacao') {
    // Selo estelar minimalista para Potenciação (x²)
    return (
      <svg
        className="treasure-card__crest-svg"
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
      >
        <polygon
          points="50,4 61,34 94,34 67,54 77,86 50,67 23,86 33,54 6,34 39,34"
          stroke="currentColor"
          strokeWidth="2.2"
          fill="rgba(245, 158, 11, 0.12)"
        />
        <circle
          cx="50"
          cy="50"
          r="29"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeDasharray="3 3"
        />
        <circle cx="50" cy="50" r="24" fill="#fffdf5" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }

  if (type === 'dobro') {
    // Selo de losango duplo para Dobro (×2)
    return (
      <svg
        className="treasure-card__crest-svg"
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
      >
        <polygon
          points="50,4 96,50 50,96 4,50"
          stroke="currentColor"
          strokeWidth="2.4"
          fill="rgba(190, 18, 60, 0.12)"
        />
        <polygon
          points="50,14 86,50 50,86 14,50"
          stroke="currentColor"
          strokeWidth="1.7"
          fill="#fffdf8"
        />
        <circle cx="50" cy="4" r="3" fill="currentColor" />
        <circle cx="96" cy="50" r="3" fill="currentColor" />
        <circle cx="50" cy="96" r="3" fill="currentColor" />
        <circle cx="4" cy="50" r="3" fill="currentColor" />
      </svg>
    );
  }

  // Selo octogonal de relíquia/gema para Número Grande (13–15)
  return (
    <svg
      className="treasure-card__crest-svg"
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      <polygon
        points="30,8 70,8 92,30 92,70 70,92 30,92 8,70 8,30"
        stroke="currentColor"
        strokeWidth="2.4"
        fill="rgba(245, 158, 11, 0.14)"
      />
      <polygon
        points="34,15 66,15 85,34 85,66 66,85 34,85 15,66 15,34"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="#fffdf5"
      />
      <polygon points="50,2 54,8 50,14 46,8" fill="currentColor" />
      <polygon points="50,86 54,92 50,98 46,92" fill="currentColor" />
    </svg>
  );
};

export const TreasureCard: React.FC<TreasureCardProps> = ({
  treasure,
  size = 'md',
  active = false,
  canActivate = false,
  onToggle,
  actionLabel,
}) => {
  const isPower = treasure.type === 'potenciacao';
  const isDouble = treasure.type === 'dobro';
  const emblem = isPower ? 'x²' : isDouble ? '×2' : String(treasure.value);
  const shortTitle = isPower ? 'Potenciação' : isDouble ? 'Dobro' : 'Número Grande';
  const variantClass = isPower
    ? 'treasure-card--power'
    : isDouble
      ? 'treasure-card--double'
      : 'treasure-card--big-num';
  const badgeIconSize = size === 'sm' ? 9 : size === 'print' ? 12 : 10;

  const cardNode = (
    <div
      className={[
        'treasure-card',
        variantClass,
        size === 'sm' ? 'treasure-card--sm' : '',
        size === 'print' ? 'treasure-card--print' : '',
        active ? 'treasure-card--active' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="treasure-card__corner treasure-card__corner--tl">{emblem}</span>

      <span className="treasure-card__badge">
        {isPower ? (
          <Sparkles size={badgeIconSize} />
        ) : isDouble ? (
          <Zap size={badgeIconSize} />
        ) : (
          <Crown size={badgeIconSize} />
        )}
        <span>Tesouro</span>
      </span>

      <div className="treasure-card__emblem-wrap">
        <RelicCrestSvg type={treasure.type} />
        <span className="treasure-card__icon">{emblem}</span>
      </div>

      <div className="treasure-card__divider" aria-hidden="true">
        <span className="treasure-card__divider-line" />
        <span className="treasure-card__divider-gem">✦</span>
        <span className="treasure-card__divider-line" />
      </div>

      <div className="treasure-card__footer">
        <div className="treasure-card__name">{shortTitle}</div>
        <div className="treasure-card__desc">{treasure.description}</div>
      </div>

      <span className="treasure-card__corner treasure-card__corner--br">{emblem}</span>
    </div>
  );

  if (!canActivate || !onToggle) {
    return cardNode;
  }

  return (
    <div className="treasure-card-wrap">
      {cardNode}
      <button
        type="button"
        className={`btn btn-sm ${active ? 'btn-secondary' : 'btn-primary'}`}
        onClick={onToggle}
      >
        {actionLabel ?? (active ? 'Cancelar uso' : 'Usar na expressão')}
      </button>
    </div>
  );
};
