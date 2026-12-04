import React, { useMemo, useState } from 'react';
import { Printer, Scissors, Sun, X } from 'lucide-react';
import { MONSTER_CATALOG } from '../../data/monsters';
import {
  NUMBER_DECK_DISTRIBUTION,
  OPERATOR_COPIES_EACH,
  OPERATOR_SYMBOLS,
} from '../../engine/gameEngine';
import type { MonsterDefinition, OperatorSymbol, TreasureCard as TreasureCardData } from '../../types/game';
import { CardBack } from '../cards/CardBack';
import { MonsterCardFrame } from '../cards/MonsterCardFrame';
import { NumberCard } from '../cards/NumberCard';
import { OperatorCard } from '../cards/OperatorCard';
import { TreasureCard } from '../cards/TreasureCard';

interface PrintSheetsModalProps {
  open: boolean;
  onClose: () => void;
}

type PrintDeckSelection =
  | 'all_sample'
  | 'numbers_full'
  | 'operators_full'
  | 'treasures'
  | 'monsters'
  | 'backs';

type PrintableCardItem =
  | { key: string; kind: 'number'; value: number }
  | { key: string; kind: 'operator'; symbol: OperatorSymbol }
  | { key: string; kind: 'treasure'; treasure: TreasureCardData }
  | { key: string; kind: 'monster'; monster: MonsterDefinition }
  | { key: string; kind: 'back' };

const PRINT_TREASURES: TreasureCardData[] = [
  {
    id: 'print-t-12',
    type: 'numero_grande',
    value: 12,
    name: 'Número Grande (12)',
    description: 'Substitui uma das cartas de número reveladas na rodada pelo valor 12.',
  },
  {
    id: 'print-t-13',
    type: 'numero_grande',
    value: 13,
    name: 'Número Grande (13)',
    description: 'Substitui uma das cartas de número reveladas na rodada pelo valor 13.',
  },
  {
    id: 'print-t-14',
    type: 'numero_grande',
    value: 14,
    name: 'Número Grande (14)',
    description: 'Substitui uma das cartas de número reveladas na rodada pelo valor 14.',
  },
  {
    id: 'print-t-15',
    type: 'numero_grande',
    value: 15,
    name: 'Número Grande (15)',
    description: 'Substitui uma das cartas de número reveladas na rodada pelo valor 15.',
  },
  {
    id: 'print-t-pow-1',
    type: 'potenciacao',
    name: 'Potenciação (x²)',
    description: 'Eleva ao quadrado 1 carta de número escolhida na expressão (n²).',
  },
  {
    id: 'print-t-pow-2',
    type: 'potenciacao',
    name: 'Potenciação (x²)',
    description: 'Eleva ao quadrado 1 carta de número escolhida na expressão (n²).',
  },
];

function chunkIntoPages<T>(items: T[], perPage = 9): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += perPage) {
    pages.push(items.slice(i, i + perPage));
  }
  return pages;
}

export const PrintSheetsModal: React.FC<PrintSheetsModalProps> = ({ open, onClose }) => {
  const [selection, setSelection] = useState<PrintDeckSelection>('all_sample');
  const [inkSaver, setInkSaver] = useState<boolean>(true);
  const [cutGuides, setCutGuides] = useState<boolean>(true);

  const cards = useMemo<PrintableCardItem[]>(() => {
    const list: PrintableCardItem[] = [];

    if (selection === 'numbers_full') {
      let idx = 0;
      for (const entry of NUMBER_DECK_DISTRIBUTION) {
        for (let c = 0; c < entry.count; c++) {
          list.push({ key: `num-${entry.value}-${idx++}`, kind: 'number', value: entry.value });
        }
      }
      return list;
    }

    if (selection === 'operators_full') {
      let idx = 0;
      for (const sym of OPERATOR_SYMBOLS) {
        for (let c = 0; c < OPERATOR_COPIES_EACH; c++) {
          list.push({ key: `op-${sym}-${idx++}`, kind: 'operator', symbol: sym });
        }
      }
      return list;
    }

    if (selection === 'treasures') {
      return PRINT_TREASURES.map((t) => ({
        key: t.id,
        kind: 'treasure',
        treasure: t,
      }));
    }

    if (selection === 'monsters') {
      return MONSTER_CATALOG.map((m) => ({
        key: `m-${m.id}`,
        kind: 'monster',
        monster: m,
      }));
    }

    if (selection === 'backs') {
      return Array.from({ length: 9 }, (_, i) => ({
        key: `back-${i}`,
        kind: 'back' as const,
      }));
    }

    // all_sample: 1 amostra de cada tipo para conferência rápida (todos 63x88mm!)
    for (let v = 1; v <= 10; v++) {
      list.push({ key: `sample-num-${v}`, kind: 'number', value: v });
    }
    for (const sym of OPERATOR_SYMBOLS) {
      list.push({ key: `sample-op-${sym}`, kind: 'operator', symbol: sym });
    }
    for (const t of PRINT_TREASURES.slice(0, 5)) {
      list.push({ key: `sample-${t.id}`, kind: 'treasure', treasure: t });
    }
    for (const m of MONSTER_CATALOG.slice(0, 3)) {
      list.push({ key: `sample-m-${m.id}`, kind: 'monster', monster: m });
    }
    list.push({ key: 'sample-back', kind: 'back' });
    return list;
  }, [selection]);

  const pages = useMemo(() => chunkIntoPages(cards, 9), [cards]);

  if (!open) return null;

  const renderCard = (item: PrintableCardItem) => {
    switch (item.kind) {
      case 'number':
        return <NumberCard size="print" value={item.value} />;
      case 'operator':
        return <OperatorCard size="print" symbol={item.symbol} />;
      case 'treasure':
        return <TreasureCard size="print" treasure={item.treasure} />;
      case 'monster': {
        const m = item.monster;
        return (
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
        );
      }
      case 'back':
        return <CardBack size="print" />;
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ maxWidth: 1020 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header no-print">
          <div>
            <h2 className="panel-title" style={{ margin: 0 }}>
              <Printer size={18} />
              Folhas para Impressão — Padrão 63×88mm (A4, 9 cartas/folha)
            </h2>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Todas as cartas (números, operadores, tesouros, monstros e verso) têm exatamente{' '}
              <strong>63mm × 88mm</strong> (tamanho padrão Poker/TCG, compatível com sleeves comuns).
              Na janela de impressão, use <strong>Escala: 100%</strong> e ative{' '}
              <strong>Gráficos de segundo plano</strong>.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={16} />
            Fechar
          </button>
        </div>

        {/* Controles (ocultos na impressão) */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <button
              type="button"
              className={`btn btn-sm ${selection === 'all_sample' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelection('all_sample')}
            >
              Amostra Completa (23 cartas)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${selection === 'numbers_full' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelection('numbers_full')}
            >
              Deck de Números Completo (65 cartas)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${selection === 'operators_full' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelection('operators_full')}
            >
              Deck de Operadores (16 cartas)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${selection === 'treasures' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelection('treasures')}
            >
              Tesouros (6 cartas)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${selection === 'monsters' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelection('monsters')}
            >
              Seres Mitológicos ({MONSTER_CATALOG.length} cartas)
            </button>
            <button
              type="button"
              className={`btn btn-sm ${selection === 'backs' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelection('backs')}
            >
              Folha de Versos (9 por folha A4)
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn btn-sm ${inkSaver ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setInkSaver((v) => !v)}
                title="Usa fundo claro para economizar tinta em impressoras comuns"
              >
                <Sun size={14} />
                {inkSaver ? 'Economia de Tinta: LIGADA' : 'Cores Escuras Completas'}
              </button>

              <button
                type="button"
                className={`btn btn-sm ${cutGuides ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCutGuides((v) => !v)}
              >
                <Scissors size={14} />
                {cutGuides ? 'Guias de Corte: LIGADAS' : 'Guias de Corte: DESLIGADAS'}
              </button>

              <span className="stat-pill">
                {cards.length} cartas • {pages.length} folha{pages.length > 1 ? 's' : ''} A4
              </span>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.print()}
            >
              <Printer size={16} />
              Imprimir / Salvar PDF (A4)
            </button>
          </div>
        </div>

        {/* Folhas A4 prontas para visualização e impressão */}
        <div
          className={[
            'print-preview-scroll',
            inkSaver ? 'print-ink-saver' : '',
            cutGuides ? 'print-cut-guides' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {pages.map((pageCards, pageIdx) => (
            <section key={pageIdx} className="print-page">
              <div className="print-page__meta">
                <span>Batalha Numérica — Padrão 63×88mm (Escala 100%)</span>
                <span>
                  Folha {pageIdx + 1} de {pages.length}
                </span>
              </div>
              <div className="print-grid">
                {pageCards.map((item) => (
                  <div key={item.key} className="print-card-cell">
                    {renderCard(item)}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
