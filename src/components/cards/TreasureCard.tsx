import React from 'react';
import { Crown, Sparkles } from 'lucide-react';
import type { TreasureCard as TreasureCardData } from '../../types/game';

export interface TreasureCardProps {
  treasure: TreasureCardData;
  size?: 'sm' | 'md' | 'print';
  active?: boolean;
  canActivate?: boolean;
  onToggle?: () => void;
  actionLabel?: string;
}

const RelicCrestSvg: React.FC<{ isPower: boolean }> = ({ isPower }) => {
  if (isPower) {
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

  // Selo octogonal de relíquia/gema para Número Grande (12–15)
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
  const emblem = isPower ? 'x²' : String(treasure.value);
  const shortTitle = isPower ? 'Potenciação' : 'Número Grande';
  const badgeIconSize = size === 'sm' ? 9 : size === 'print' ? 12 : 10;

  const cardNode = (
    <div
      className={[
        'treasure-card',
        isPower ? 'treasure-card--power' : 'treasure-card--big-num',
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
        ) : (
          <Crown size={badgeIconSize} />
        )}
        <span>Tesouro</span>
      </span>

      <div className="treasure-card__emblem-wrap">
        <RelicCrestSvg isPower={isPower} />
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
