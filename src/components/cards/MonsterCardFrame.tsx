import React, { useEffect, useState } from 'react';
import { TIER_LABELS } from '../../data/monsters';
import { OPERATOR_DISPLAY } from '../../engine/expression';
import type { MonsterResistance, MonsterTier, OperatorSymbol } from '../../types/game';

export interface MonsterCardFrameProps {
  /** Nome do ser mitológico (banner superior) */
  name: string;
  /** Nível do inimigo: 'criatura' | 'guardiao' | 'entidade' */
  tier: MonsterTier;
  /** Nome da mitologia de origem (exibido em "TIER • MITOLOGIA") */
  mythology: string;
  /**
   * Caminho ou URL da pixel art do monstro (ex: '/personagens_pixel_art/dragao.png').
   * Quando ausente ou não encontrada, exibe o espaço placeholder estilizado.
   */
  imageSrc?: string;
  /** Emblema textual de apoio para o modo placeholder */
  placeholderEmblem?: string;
  /** Cor temática opcional (mantida na interface por compatibilidade) */
  mythologyAccent?: string;
  /** Vida atual e vida máxima */
  hp: number;
  maxHp: number;
  /** Faixas de HP para impressão física (ex.: ["80-100", "150-180"]) */
  printHpRanges?: { players3: string; players4: string };
  /** Resistências do inimigo (0 Criatura, 1 Guardião, 2 Entidade) */
  resistances: MonsterResistance[];
  /** Texto da caixa inferior de história mitológica (placeholder editável) */
  lore: string;
  /** Destaca qual resistência será disparada pela expressão atual */
  willTriggerResistance?: OperatorSymbol | null;
  /** Animação rápida de dano */
  isTakingDamage?: boolean;
  /** Tamanho do frame (todos seguem exatamente a proporção 63:88) */
  size?: 'sm' | 'md' | 'print';
}

const ResistanceShield: React.FC<{
  resistance: MonsterResistance;
  position: 'left' | 'right';
  triggering: boolean;
}> = ({ resistance, position, triggering }) => {
  const symbol = OPERATOR_DISPLAY[resistance.operator];
  return (
    <div
      className={[
        'mf-shield',
        `mf-shield--${position}`,
        resistance.used ? 'mf-shield--used' : '',
        triggering ? 'mf-shield--triggering' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      title={
        resistance.used
          ? `Resistência a "${symbol}" já foi gasta nesta batalha.`
          : `Resistência a "${symbol}": reduz o dano da rodada em 50% (uso único).`
      }
    >
      <svg className="mf-shield__svg" viewBox="0 0 64 74" aria-hidden="true">
        <path
          d="M32 3 L59 12 V36 C59 53 47 64 32 71 C17 64 5 53 5 36 V12 Z"
          className="mf-shield__outer"
        />
        <path
          d="M32 8 L53 15 V36 C53 49 43 59 32 65 C21 59 11 49 11 36 V15 Z"
          className="mf-shield__inner"
        />
      </svg>
      <span className="mf-shield__symbol">{symbol}</span>
      <span className="mf-shield__sub">{resistance.used ? 'gasta' : '-50%'}</span>
    </div>
  );
};

/**
 * Componente reutilizável de Frame de Carta de Ser Mitológico ("Batalha Numérica").
 *
 * Layout inspirado em moldura de pedra esculpida e pergaminho:
 * - Medalhão circular no topo esquerdo: Pontos de Vida (HP)
 * - Banner superior de pedra: Nome do Ser Mitológico
 * - Janela central ampla: Pixel art do monstro (imageSrc) ou placeholder
 * - Faixa central de pergaminho: TIER • MITOLOGIA
 * - Caixa inferior de pergaminho: História da Mitologia
 * - Escudos inferiores nos cantos: Resistências (1 para Guardião, 2 para Entidade)
 */
export const MonsterCardFrame: React.FC<MonsterCardFrameProps> = ({
  name,
  tier,
  mythology,
  imageSrc,
  placeholderEmblem = 'I',
  hp,
  maxHp,
  printHpRanges,
  resistances,
  lore,
  willTriggerResistance = null,
  isTakingDamage = false,
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageSrc]);

  const hpPercent = maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 0;
  const isDefeated = !printHpRanges && hp <= 0;
  const cleanMythology = mythology.replace(/\s*\(Placeholder\)\s*/i, '').trim() || mythology;
  const hasResistances = resistances.length > 0;

  return (
    <article
      className={[
        'monster-frame',
        `monster-frame--${tier}`,
        size === 'sm' ? 'monster-frame--sm' : '',
        size === 'print' ? 'monster-frame--print' : '',
        isTakingDamage ? 'monster-frame--hit' : '',
        isDefeated ? 'monster-frame--defeated' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Trilhos laterais gravados (régua e compasso minimalistas) */}
      <div className="mf-rail mf-rail--left" aria-hidden="true">
        <span className="mf-rail__ticks" />
      </div>
      <div className="mf-rail mf-rail--right" aria-hidden="true">
        <span className="mf-rail__ticks" />
      </div>

      {/* Cabeçalho: Medalhão Circular de Vida (no lugar do π) + Placa do Nome */}
      <header className="mf-header">
        <div
          className={`mf-hp-orb ${printHpRanges ? 'mf-hp-orb--split' : ''}`}
          title={
            printHpRanges
              ? `Pontos de Vida — 3 Jogadores: ${printHpRanges.players3} | 4 Jogadores: ${printHpRanges.players4}`
              : `Pontos de Vida: ${hp} de ${maxHp}`
          }
        >
          {printHpRanges ? (
            <div className="mf-hp-orb__dial">
              <div className="mf-hp-orb__half mf-hp-orb__half--top">
                <span className="mf-hp-orb__players">3J</span>
                <span className="mf-hp-orb__range">
                  {printHpRanges.players3.replace('-', '–')}
                </span>
              </div>
              <div className="mf-hp-orb__divider" aria-hidden="true" />
              <div className="mf-hp-orb__half mf-hp-orb__half--bottom">
                <span className="mf-hp-orb__range">
                  {printHpRanges.players4.replace('-', '–')}
                </span>
                <span className="mf-hp-orb__players">4J</span>
              </div>
            </div>
          ) : (
            <span className="mf-hp-orb__value">{hp}</span>
          )}
          <span className="mf-hp-orb__sub">
            {printHpRanges ? 'HP' : hp < maxHp ? `/${maxHp}` : 'HP'}
          </span>
        </div>

        <div className="mf-name-bar">
          <h3 className="mf-name" title={name}>
            {name}
          </h3>
        </div>
      </header>

      {/* Janela Central da Arte Pixel Art (ou Placeholder) */}
      <div className="mf-art-window">
        {imageSrc && !imgFailed ? (
          <img
            src={imageSrc}
            alt={`Arte de ${name}`}
            className="mf-pixel-art"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="mf-placeholder">
            <div className="mf-placeholder__crest">{placeholderEmblem}</div>
            <span className="mf-placeholder__label">Pixel Art Placeholder</span>
          </div>
        )}

        {!printHpRanges && (
          <div className="mf-hp-bar-wrap" aria-hidden="true">
            <div className="mf-hp-bar" style={{ width: `${hpPercent}%` }} />
          </div>
        )}
      </div>

      {/* Faixa Central de Pergaminho: TIER • MITOLOGIA (no lugar de "CRIATURA • SÁBIO") */}
      <div className="mf-type-bar" title={`${TIER_LABELS[tier]} • ${mythology}`}>
        <span>{TIER_LABELS[tier]}</span>
        <span className="mf-type-bar__dot" aria-hidden="true">
          •
        </span>
        <span>{cleanMythology}</span>
      </div>

      {/* Caixa Inferior de Pergaminho: História Mitológica */}
      <div
        className={`mf-lore-box ${hasResistances ? 'mf-lore-box--with-shields' : ''}`}
        title={lore}
      >
        <p className="mf-lore-text">{lore}</p>
      </div>

      {/* Base de pedra gravada com símbolos matemáticos */}
      <footer className="mf-bottom-engraving" aria-hidden="true">
        <span>+</span>
        <span>−</span>
        <span>×</span>
        <span>÷</span>
      </footer>

      {/* Escudos de Resistência nos cantos inferiores (1 p/ Guardião, 2 p/ Entidade) */}
      {resistances.length === 1 && (
        <ResistanceShield
          resistance={resistances[0]}
          position="right"
          triggering={
            !resistances[0].used && willTriggerResistance === resistances[0].operator
          }
        />
      )}

      {resistances.length >= 2 && (
        <>
          <ResistanceShield
            resistance={resistances[0]}
            position="left"
            triggering={
              !resistances[0].used && willTriggerResistance === resistances[0].operator
            }
          />
          <ResistanceShield
            resistance={resistances[1]}
            position="right"
            triggering={
              !resistances[1].used && willTriggerResistance === resistances[1].operator
            }
          />
        </>
      )}
    </article>
  );
};
