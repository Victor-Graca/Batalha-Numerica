import React, { useState } from 'react';
import { BookOpen, Eye, EyeOff, LayoutGrid, Play, Printer, Users } from 'lucide-react';
import { CardBack } from '../cards/CardBack';

interface SetupScreenProps {
  onStartGame: (config: {
    playerCount: 3 | 4;
    playerNames: string[];
    privacyMode: boolean;
  }) => void;
  onOpenRules: () => void;
  onOpenGallery: () => void;
  onOpenPrint: () => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  onStartGame,
  onOpenRules,
  onOpenGallery,
  onOpenPrint,
}) => {
  const [playerCount, setPlayerCount] = useState<3 | 4>(3);
  const [names, setNames] = useState<string[]>([
    'Guerreiro 1',
    'Guerreiro 2',
    'Guerreiro 3',
    'Guerreiro 4',
  ]);
  const [privacyMode, setPrivacyMode] = useState<boolean>(true);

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

  return (
    <div className="setup-container">
      <section className="hero-card">
        <div>
          <span
            className="stat-pill"
            style={{ marginBottom: '0.85rem', borderColor: 'rgba(226,182,89,0.5)' }}
          >
            Protótipo Digital Jogável • Cooperativo (3–4 jogadores)
          </span>
          <h1 className="hero-title">Batalha Numérica</h1>
          <p className="hero-subtitle">
            Reúna seu grupo de guerreiros para derrotar três seres mitológicos em níveis
            crescentes de poder — <strong>Criatura</strong>, <strong>Guardião</strong> e{' '}
            <strong>Entidade Lendária</strong> — usando cartas de números, operadores
            obrigatórios e tesouros antes que o deck de números acabe.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1.15rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onOpenRules}>
              <BookOpen size={16} />
              Ler Regras
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenGallery}>
              <LayoutGrid size={16} />
              Galeria &amp; Testador de Frame
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenPrint}>
              <Printer size={16} />
              Imprimir Cartas (A4 63×88mm)
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <CardBack size="lg" />
        </div>
      </section>

      <form onSubmit={handleSubmit} className="setup-grid">
        {/* Número de jogadores & Nomes */}
        <div className="panel">
          <h2 className="panel-title">
            <Users size={16} />
            Grupo de Guerreiros
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem', marginBottom: '1rem' }}>
            <button
              type="button"
              className={`btn ${playerCount === 3 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPlayerCount(3)}
            >
              3 Jogadores
            </button>
            <button
              type="button"
              className={`btn ${playerCount === 4 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPlayerCount(4)}
            >
              4 Jogadores
            </button>
          </div>

          <div
            style={{
              fontSize: '0.8rem',
              color: '#cbd5e1',
              background: 'rgba(9,13,22,0.55)',
              border: '1px solid rgba(148,163,184,0.18)',
              borderRadius: '10px',
              padding: '0.6rem 0.75rem',
              marginBottom: '0.9rem',
            }}
          >
            {playerCount === 3 ? (
              <>
                <strong>3 jogadores:</strong> 2 cartas iniciais cada • <strong>59</strong> no deck •{' '}
                <strong>2</strong> operadores/rodada • até <strong>20 ataques</strong>.
              </>
            ) : (
              <>
                <strong>4 jogadores:</strong> 2 cartas iniciais cada • <strong>57</strong> no deck •{' '}
                <strong>3</strong> operadores/rodada • até <strong>15 ataques</strong>.
              </>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {Array.from({ length: playerCount }, (_, idx) => (
              <label key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Jogador {idx + 1}
                </span>
                <input
                  type="text"
                  className="input-field"
                  value={names[idx]}
                  maxLength={24}
                  onChange={(e) => handleNameChange(idx, e.target.value)}
                  placeholder={`Guerreiro ${idx + 1}`}
                />
              </label>
            ))}
          </div>
        </div>

        {/* Modo de privacidade + Iniciar */}
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <h2 className="panel-title">Modo de Seleção Secreta</h2>
            <p style={{ margin: '0 0 0.85rem 0', fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Pelas regras, cada jogador escolhe sua carta de número em silêncio e a joga
              fechada antes da revelação simultânea.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <button
                type="button"
                className={`btn ${privacyMode ? 'btn-primary' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '0.75rem 0.9rem' }}
                onClick={() => setPrivacyMode(true)}
              >
                <EyeOff size={18} style={{ flexShrink: 0 }} />
                <div>
                  <div>Passa-e-Joga com Privacidade (Recomendado)</div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 400, opacity: 0.85 }}>
                    Oculta a mão entre jogadores até cada um clicar para revelar a própria vez.
                  </div>
                </div>
              </button>

              <button
                type="button"
                className={`btn ${!privacyMode ? 'btn-primary' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '0.75rem 0.9rem' }}
                onClick={() => setPrivacyMode(false)}
              >
                <Eye size={18} style={{ flexShrink: 0 }} />
                <div>
                  <div>Modo Teste Rápido (Mãos Visíveis)</div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 400, opacity: 0.85 }}>
                    Exibe todas as mãos simultaneamente — ideal para testar ou demonstrar sozinho.
                  </div>
                </div>
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
            <Play size={18} />
            Iniciar Batalha Numérica
          </button>
        </div>
      </form>
    </div>
  );
};
