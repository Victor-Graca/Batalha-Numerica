import React from 'react';
import { MONSTER_CATALOG } from '../../data/monsters';
import { OPERATOR_SYMBOLS } from '../../engine/gameEngine';
import type { OperatorSymbol, TreasureCard as TreasureCardData } from '../../types/game';
import { CardBack } from '../cards/CardBack';
import { MonsterCardFrame } from '../cards/MonsterCardFrame';
import { NumberCard } from '../cards/NumberCard';
import { OperatorCard } from '../cards/OperatorCard';
import { TreasureCard } from '../cards/TreasureCard';

const EXPORT_TREASURES: Array<{ filename: string; treasure: TreasureCardData }> = [
  {
    filename: 'tesouro_dobro_x2.png',
    treasure: {
      id: 'export-t-double',
      type: 'dobro',
      name: 'Dobro (×2)',
      description: 'Multiplica por 2 o resultado final de toda a expressão da rodada.',
    },
  },
  {
    filename: 'tesouro_numero_grande_13.png',
    treasure: {
      id: 'export-t-13',
      type: 'numero_grande',
      value: 13,
      name: 'Número Grande (13)',
      description: 'Substitui uma das cartas de número reveladas na rodada pelo valor 13.',
    },
  },
  {
    filename: 'tesouro_numero_grande_14.png',
    treasure: {
      id: 'export-t-14',
      type: 'numero_grande',
      value: 14,
      name: 'Número Grande (14)',
      description: 'Substitui uma das cartas de número reveladas na rodada pelo valor 14.',
    },
  },
  {
    filename: 'tesouro_numero_grande_15.png',
    treasure: {
      id: 'export-t-15',
      type: 'numero_grande',
      value: 15,
      name: 'Número Grande (15)',
      description: 'Substitui uma das cartas de número reveladas na rodada pelo valor 15.',
    },
  },
  {
    filename: 'tesouro_potenciacao_x2.png',
    treasure: {
      id: 'export-t-pow',
      type: 'potenciacao',
      name: 'Potenciação (x²)',
      description: 'Eleva ao quadrado 1 carta de número escolhida na expressão (n²).',
    },
  },
];

const OPERATOR_FILENAMES: Record<OperatorSymbol, string> = {
  '+': 'operador_soma.png',
  '-': 'operador_subtracao.png',
  x: 'operador_multiplicacao.png',
  '/': 'operador_divisao.png',
};

function slugifyName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

/**
 * Palco dedicado para exportação de todas as cartas do jogo em PNG
 * na proporção exata 63×88 (252×352 CSS px @ 3x = 756×1056 px, ~305 DPI).
 */
export const CardExportStage: React.FC = () => {
  const createdMonsters = MONSTER_CATALOG.filter((m) => Boolean(m.imageSrc));

  return (
    <div
      className="card-export-stage"
      style={
        {
          '--card-print-w': '252px',
          '--card-print-h': '352px',
          background: 'transparent',
          minHeight: '100vh',
          padding: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '24px',
          alignItems: 'flex-start',
        } as React.CSSProperties
      }
    >
      <style>{`
        html, body, #root {
          background: transparent !important;
          background-image: none !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        .export-card-slot {
          width: 252px;
          height: 352px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          flex-shrink: 0;
        }
      `}</style>

      {/* Verso Oficial */}
      <div className="export-card-slot" data-export-path="verso/verso_batalha_numerica.png">
        <CardBack size="print" />
      </div>

      {/* Cartas de Números (1 a 10) */}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
        <div
          key={`num-${value}`}
          className="export-card-slot"
          data-export-path={`numeros/numero_${String(value).padStart(2, '0')}.png`}
        >
          <NumberCard size="print" value={value} />
        </div>
      ))}

      {/* Cartas de Operadores (+, -, x, /) */}
      {OPERATOR_SYMBOLS.map((symbol) => (
        <div
          key={`op-${symbol}`}
          className="export-card-slot"
          data-export-path={`operadores/${OPERATOR_FILENAMES[symbol]}`}
        >
          <OperatorCard size="print" symbol={symbol} />
        </div>
      ))}

      {/* Cartas de Tesouro (Números Grandes 12-15 e Potenciação x²) */}
      {EXPORT_TREASURES.map(({ filename, treasure }) => (
        <div
          key={treasure.id}
          className="export-card-slot"
          data-export-path={`tesouros/${filename}`}
        >
          <TreasureCard size="print" treasure={treasure} />
        </div>
      ))}

      {/* Cartas de Monstros criados (com arte pixel art), agrupados por mitologia */}
      {createdMonsters.map((m) => {
        const tierPrefix =
          m.tier === 'criatura' ? 'arauto' : m.tier === 'entidade' ? 'lendario' : m.tier;
        const mythFolder = slugifyName(m.mythologyName.replace(/^Mitologia\s+/i, ''));
        return (
        <div
          key={m.id}
          className="export-card-slot"
          data-export-path={`monstros/${mythFolder}/${tierPrefix}_${slugifyName(m.name)}.png`}
        >
          <MonsterCardFrame
            size="print"
            name={m.name}
            tier={m.tier}
            mythology={m.mythologyName}
            imageSrc={m.imageSrc}
            placeholderEmblem={m.placeholderEmblem}
            mythologyAccent={m.mythologyAccent}
            hp={m.hpRange3Players[1]}
            maxHp={m.hpRange3Players[1]}
            printHpRanges={{
              players3: `${m.hpRange3Players[0]}-${m.hpRange3Players[1]}`,
              players4: `${m.hpRange4Players[0]}-${m.hpRange4Players[1]}`,
            }}
            resistances={m.defaultResistances.map((op) => ({ operator: op, used: false }))}
            lore={m.lore}
          />
        </div>
        );
      })}
    </div>
  );
};
