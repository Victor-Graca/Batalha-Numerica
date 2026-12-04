import React from 'react';
import { BookOpen, X } from 'lucide-react';
import { NUMBER_DECK_DISTRIBUTION } from '../../engine/gameEngine';

interface RulesModalProps {
  open: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="panel-title" style={{ margin: 0 }}>
            <BookOpen size={18} />
            Regras Oficiais — Batalha Numérica
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={16} />
            Fechar
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.88rem', lineHeight: 1.55, color: '#cbd5e1' }}>
          <div>
            <h3 style={{ margin: '0 0 0.35rem 0', color: 'var(--gold-bright)', fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>
              Objetivo (Cooperativo • 3 a 4 jogadores)
            </h3>
            <p style={{ margin: 0 }}>
              <strong>Vitória:</strong> derrotar os três seres mitológicos de mitologias diferentes,
              nesta ordem: <strong>1 Arauto → 1 Guardião → 1 Lendário</strong>.<br />
              <strong>Derrota:</strong> o deck de números acaba antes disso. O descarte de números
              nunca volta ao deck. Se, após um ataque que não vence a partida, algum jogador não
              puder comprar sua carta de número, o grupo perde.
            </p>
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.35rem 0', color: 'var(--gold-bright)', fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>
              Estrutura da Rodada
            </h3>
            <ol style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <li>A resistência do inimigo (se houver) e <strong>N − 1</strong> cartas de operadores são reveladas.</li>
              <li>Em <strong>silêncio</strong>, cada jogador escolhe 1 das 2 cartas de número da mão e a joga fechada.</li>
              <li>Todos revelam simultaneamente. A partir daí, o grupo pode conversar para montar a expressão.</li>
              <li>Os jogadores escolhem a ordem dos números, a ordem dos operadores e o uso de parênteses. <strong>Todos os operadores sorteados são obrigatórios.</strong></li>
              <li>O uso de tesouros deve ser anunciado junto com a expressão fechada.</li>
              <li>O resultado da expressão é o dano (decimais arredondam para baixo; valores ≤ 0 causam 0 de dano).</li>
              <li>Depois do ataque, números usados e operadores vão para seus descartes, e cada jogador compra 1 número. O deck de operadores (16 cartas) reembaralha quando acaba.</li>
            </ol>
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.35rem 0', color: 'var(--gold-bright)', fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>
              Resistências e Tesouros
            </h3>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <li><strong>Arautos:</strong> sem resistências (80–100 HP para 3p | 150–180 HP para 4p).</li>
              <li><strong>Guardiões:</strong> 1 resistência (140–180 HP para 3p | 250–300 HP para 4p).</li>
              <li><strong>Lendários:</strong> 2 resistências (220–260 HP para 3p | 400–450 HP para 4p). Apenas 1 dispara por rodada; se ambos os operadores aparecerem, dispara a mais forte (ex.: × antes de +).</li>
              <li><strong>Efeito da resistência:</strong> reduz o dano total da rodada em <strong>50%</strong> (arredondado para baixo) e funciona <strong>apenas uma vez</strong>.</li>
              <li><strong>Tesouros (ganhos ao derrotar Arauto ou Guardião):</strong> ficam no centro da mesa para todo o grupo. Podem ser <strong>Número Grande (13 a 15)</strong> — substitui um dos números revelados —, <strong>Potenciação (n²)</strong> — eleva ao quadrado 1 carta de número escolhida dentro da expressão — ou <strong>Dobro (×2)</strong> — multiplica por 2 o resultado final de toda a expressão da rodada.</li>
            </ul>
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.35rem 0', color: 'var(--gold-bright)', fontFamily: 'var(--font-display)', fontSize: '0.95rem' }}>
              Deck de Números (65 cartas • média 5,35 • sem reembaralhar)
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {NUMBER_DECK_DISTRIBUTION.map((d) => (
                <span key={d.value} className="stat-pill" style={{ fontFamily: 'var(--font-mono)' }}>
                  #{d.value}: {d.count}x
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
