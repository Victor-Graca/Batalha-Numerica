import React, { useEffect, useState } from 'react';
import { LayoutGrid, Upload, X } from 'lucide-react';
import { MONSTER_CATALOG } from '../../data/monsters';
import type { MonsterTier, OperatorSymbol } from '../../types/game';
import { CardBack } from '../cards/CardBack';
import { MonsterCardFrame } from '../cards/MonsterCardFrame';
import { NumberCard } from '../cards/NumberCard';
import { OperatorCard } from '../cards/OperatorCard';
import { TreasureCard } from '../cards/TreasureCard';

interface CardGalleryModalProps {
  open: boolean;
  onClose: () => void;
}

export const CardGalleryModal: React.FC<CardGalleryModalProps> = ({ open, onClose }) => {
  const [tab, setTab] = useState<'tester' | 'monsters' | 'cards'>('tester');

  // Estado do testador interativo do MonsterCardFrame reutilizável
  const [previewImgUrl, setPreviewImgUrl] = useState<string | undefined>(undefined);
  const [customName, setCustomName] = useState('Nome do Ser Mitológico');
  const [customMythology, setCustomMythology] = useState('Mitologia (Placeholder)');
  const [customTier, setCustomTier] = useState<MonsterTier>('entidade');
  const [customHp, setCustomHp] = useState(240);
  const [customLore, setCustomLore] = useState(
    'Caixa de história mitológica: escreva aqui um breve resumo da origem e dos feitos deste ser na mitologia escolhida.',
  );
  const [selectedResistances, setSelectedResistances] = useState<OperatorSymbol[]>(['x', '+']);

  useEffect(() => {
    return () => {
      if (previewImgUrl) URL.revokeObjectURL(previewImgUrl);
    };
  }, [previewImgUrl]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewImgUrl) URL.revokeObjectURL(previewImgUrl);
    setPreviewImgUrl(URL.createObjectURL(file));
  };

  const toggleResistance = (op: OperatorSymbol) => {
    setSelectedResistances((prev) =>
      prev.includes(op) ? prev.filter((item) => item !== op) : [...prev, op].slice(0, 2),
    );
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="panel-title" style={{ margin: 0 }}>
            <LayoutGrid size={18} />
            Galeria de Cartas &amp; Frame Reutilizável
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={16} />
            Fechar
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.15rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'tester' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('tester')}
          >
            Testador de Frame (Pixel Art)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'monsters' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('monsters')}
          >
            Seres Mitológicos ({MONSTER_CATALOG.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'cards' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('cards')}
          >
            Verso, Números, Operadores &amp; Tesouros
          </button>
        </div>

        {tab === 'tester' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(260px, 340px) minmax(0, 1fr)',
              gap: '1.25rem',
              alignItems: 'start',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <MonsterCardFrame
                name={customName || 'Sem Nome'}
                tier={customTier}
                mythology={customMythology || 'Mitologia'}
                imageSrc={previewImgUrl}
                placeholderEmblem="★"
                hp={customHp}
                maxHp={customHp}
                resistances={
                  customTier === 'criatura'
                    ? []
                    : selectedResistances
                        .slice(0, customTier === 'guardiao' ? 1 : 2)
                        .map((op) => ({ operator: op, used: false }))
                }
                lore={customLore}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                O componente reutilizável <code>MonsterCardFrame</code> envolve automaticamente
                qualquer imagem gerada pelo <code>pixelArt.py</code> na moldura oficial de carta de{' '}
                <strong>Batalha Numérica</strong>. Carregue uma imagem local abaixo para testar:
              </p>

              <label className="btn btn-secondary" style={{ width: 'fit-content' }}>
                <Upload size={16} />
                Escolher imagem Pixel Art (.png / .jpg)
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Nome da Carta
                  <input
                    className="input-field"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Mitologia
                  <input
                    className="input-field"
                    value={customMythology}
                    onChange={(e) => setCustomMythology(e.target.value)}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Nível (muda a moldura)
                  <select
                    className="input-field"
                    value={customTier}
                    onChange={(e) => setCustomTier(e.target.value as MonsterTier)}
                  >
                    <option value="criatura">Arauto (sem resistência)</option>
                    <option value="guardiao">Guardião (1 resistência)</option>
                    <option value="entidade">Lendário (2 resistências)</option>
                  </select>
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Pontos de Vida (HP)
                  <input
                    type="number"
                    className="input-field"
                    value={customHp}
                    min={10}
                    max={999}
                    onChange={(e) => setCustomHp(Number(e.target.value) || 100)}
                  />
                </label>
              </div>

              {customTier !== 'criatura' && (
                <div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    Resistências (até {customTier === 'guardiao' ? '1' : '2'}):
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {(['+', '-', 'x', '/'] as OperatorSymbol[]).map((op) => (
                      <button
                        key={op}
                        type="button"
                        className={`btn btn-sm ${
                          selectedResistances.includes(op) ? 'btn-primary' : 'btn-secondary'
                        }`}
                        onClick={() => toggleResistance(op)}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                História Mitológica
                <textarea
                  className="input-field"
                  rows={3}
                  value={customLore}
                  onChange={(e) => setCustomLore(e.target.value)}
                />
              </label>
            </div>
          </div>
        )}

        {tab === 'monsters' && (
          <div className="gallery-grid">
            {MONSTER_CATALOG.map((m) => (
              <MonsterCardFrame
                key={m.id}
                size="sm"
                name={m.name}
                tier={m.tier}
                mythology={m.mythologyName}
                imageSrc={m.imageSrc}
                placeholderEmblem={m.placeholderEmblem}
                mythologyAccent={m.mythologyAccent}
                hp={m.hpRange3Players[1]}
                maxHp={m.hpRange3Players[1]}
                resistances={m.defaultResistances.map((op) => ({ operator: op, used: false }))}
                lore={m.lore}
              />
            ))}
          </div>
        )}

        {tab === 'cards' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <h3 className="panel-title">Verso Oficial (Tema Batalha Numérica)</h3>
              <div className="cards-row">
                <CardBack size="sm" subtitle="Deck Números" countBadge={59} />
                <CardBack size="md" subtitle="Carta Fechada" />
                <CardBack size="lg" subtitle="Batalha Numérica" />
              </div>
            </div>

            <div>
              <h3 className="panel-title">Cartas de Números (1 a 10)</h3>
              <div className="cards-row">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
                  <NumberCard key={v} size="sm" value={v} />
                ))}
              </div>
            </div>

            <div>
              <h3 className="panel-title">Cartas de Operadores (4 cópias de cada)</h3>
              <div className="cards-row">
                {(['+', '-', 'x', '/'] as OperatorSymbol[]).map((sym) => (
                  <OperatorCard key={sym} symbol={sym} />
                ))}
              </div>
            </div>

            <div>
              <h3 className="panel-title">Cartas de Tesouro</h3>
              <div className="cards-row">
                <TreasureCard
                  treasure={{
                    id: 'demo-1',
                    type: 'numero_grande',
                    value: 14,
                    name: 'Número Grande (14)',
                    description: 'Substitui uma das cartas de número reveladas na rodada pelo valor 14.',
                  }}
                />
                <TreasureCard
                  treasure={{
                    id: 'demo-2',
                    type: 'potenciacao',
                    name: 'Potenciação (x²)',
                    description: 'Eleva ao quadrado 1 carta de número escolhida na expressão (n²).',
                  }}
                />
                <TreasureCard
                  treasure={{
                    id: 'demo-3',
                    type: 'dobro',
                    name: 'Dobro (×2)',
                    description: 'Multiplica por 2 o resultado final de toda a expressão da rodada.',
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
