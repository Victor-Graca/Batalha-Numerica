import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Eye,
  EyeOff,
  LayoutGrid,
  Play,
  Swords,
  Users,
} from 'lucide-react';
import { MONSTER_CATALOG } from '../../data/monsters';
import { MonsterCardFrame } from '../cards/MonsterCardFrame';

interface SetupScreenProps {
  onStartGame: (config: {
    playerCount: 3 | 4;
    playerNames: string[];
    privacyMode: boolean;
  }) => void;
  onOpenRules: () => void;
  onOpenGallery: () => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  onStartGame,
  onOpenRules,
  onOpenGallery,
}) => {
  const [step, setStep] = useState<'title' | 'party'>('title');
  const [playerCount, setPlayerCount] = useState<3 | 4>(3);
  const [names, setNames] = useState<string[]>([
    'Guerreiro 1',
    'Guerreiro 2',
    'Guerreiro 3',
    'Guerreiro 4',
  ]);
  const [privacyMode, setPrivacyMode] = useState<boolean>(true);

  // 3 cartas lendárias/icônicas em leque para a tela título
  const showcaseCards = useMemo(() => {
    const ids = ['nordica-entidade-odin', 'grega-entidade-zeus', 'brasileira-entidade-boitata'];
    return ids
      .map((id) => MONSTER_CATALOG.find((m) => m.id === id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, []);

  const handleNameChange = (idx: number, value: string) => {
    setNames((prev) => prev.map((n, i) => (i === idx ? value : n)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartGame({
      playerCount,
      playerNames: names.slice(0, playerCount),
      privacyMode,
    });
  };

  if (step === 'title') {
    return (
      <div className="title-stage">
        <div className="title-hero">
          <div className="title-menu-col">
            <span className="title-crest-badge">
              <Swords size={14} />
              Jogo de Cartas Cooperativo • 3–4 Jogadores
            </span>

            <h1 className="title-logo">
              Batalha
              <br />
              Numérica
            </h1>

            <p className="title-tagline">
              Combine números em silêncio, domine operadores obrigatórios e derrote o{' '}
              <strong>Arauto</strong>, o <strong>Guardião</strong> e o <strong>Lendário</strong>{' '}
              antes que o baralho acabe.
            </p>

            <div className="title-actions">
              <button
                type="button"
                className="btn btn-primary btn-xl"
                onClick={() => setStep('party')}
              >
                <Play size={22} fill="currentColor" />
                Jogar
              </button>

              <div className="title-actions__row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onOpenGallery}
                >
                  <LayoutGrid size={17} />
                  Cartas
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onOpenRules}
                >
                  <BookOpen size={17} />
                  Regras
                </button>
              </div>
            </div>
          </div>

          <div className="title-showcase" aria-hidden="true">
            {showcaseCards.map((m, idx) => {
              const posClass =
                idx === 0
                  ? 'showcase-card--left'
                  : idx === 1
                    ? 'showcase-card--center'
                    : 'showcase-card--right';
              return (
                <div key={m.id} className={`showcase-card ${posClass}`}>
                  <MonsterCardFrame
                    size="sm"
                    name={m.name}
                    tier={m.tier}
                    mythology={m.mythologyName}
                    imageSrc={m.imageSrc}
                    placeholderEmblem={m.placeholderEmblem}
                    hp={m.hpRange3Players[1]}
                    maxHp={m.hpRange3Players[1]}
                    resistances={m.defaultResistances.map((op) => ({
                      operator: op,
                      used: false,
                    }))}
                    lore={m.lore}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="title-stage">
      <form onSubmit={handleSubmit} className="party-board">
        <div className="party-board__header">
          <div>
            <h2 className="party-board__title">Preparar Mesa</h2>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {playerCount === 3
                ? '59 cartas no deck • 2 operadores/rodada • até 20 ataques'
                : '57 cartas no deck • 3 operadores/rodada • até 15 ataques'}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setStep('title')}
          >
            <ArrowLeft size={15} />
            Voltar
          </button>
        </div>

        <div className="party-board__grid">
          <div className="party-section">
            <span className="party-section__label">
              <Users size={15} />
              Grupo de Guerreiros
            </span>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <button
                type="button"
                className={`btn btn-sm ${playerCount === 3 ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.72rem 0.6rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                onClick={() => setPlayerCount(3)}
              >
                3 Jogadores
              </button>
              <button
                type="button"
                className={`btn btn-sm ${playerCount === 4 ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.72rem 0.6rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
                onClick={() => setPlayerCount(4)}
              >
                4 Jogadores
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.2rem' }}>
              {Array.from({ length: playerCount }, (_, idx) => (
                <input
                  key={idx}
                  type="text"
                  className="input-field"
                  value={names[idx]}
                  maxLength={24}
                  onChange={(e) => handleNameChange(idx, e.target.value)}
                  placeholder={`Guerreiro ${idx + 1}`}
                  aria-label={`Nome do Jogador ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="party-section">
            <span className="party-section__label">
              <EyeOff size={15} />
              Modo da Mesa
            </span>

            <button
              type="button"
              className={`mode-choice ${privacyMode ? 'mode-choice--active' : ''}`}
              onClick={() => setPrivacyMode(true)}
            >
              <EyeOff size={20} color="#f5d88e" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div className="mode-choice__title">Passa-e-Joga (Privacidade)</div>
                <div className="mode-choice__desc">
                  Oculta as cartas entre cada vez — ideal para jogar em grupo na mesma tela.
                </div>
              </div>
            </button>

            <button
              type="button"
              className={`mode-choice ${!privacyMode ? 'mode-choice--active' : ''}`}
              onClick={() => setPrivacyMode(false)}
            >
              <Eye size={20} color="#f5d88e" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div className="mode-choice__title">Mãos Visíveis (Teste Rápido)</div>
                <div className="mode-choice__desc">
                  Mostra todas as mãos abertas na mesa — ideal para testar ou demonstrar solo.
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="party-board__footer">
          <div style={{ display: 'flex', gap: '0.55rem' }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenRules}>
              <BookOpen size={14} />
              Regras
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenGallery}>
              <LayoutGrid size={14} />
              Cartas
            </button>
          </div>

          <button type="submit" className="btn btn-war btn-lg">
            <Swords size={20} />
            Iniciar Batalha!
          </button>
        </div>
      </form>
    </div>
  );
};
