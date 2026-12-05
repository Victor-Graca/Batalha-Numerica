import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Wand2,
} from 'lucide-react';
import { calculateRoundDamage, OPERATOR_DISPLAY } from '../../engine/expression';
import type {
  DamageCalculation,
  GameState,
  OperatorSymbol,
  TreasureCard as TreasureCardData,
} from '../../types/game';
import { NumberCard } from '../cards/NumberCard';
import { OperatorCard } from '../cards/OperatorCard';
import { TreasureCard } from '../cards/TreasureCard';

interface ExpressionBuilderProps {
  state: GameState;
  onLiveResistanceChange: (op: OperatorSymbol | null) => void;
  onAttack: (payload: {
    orderedNumberIds: string[];
    orderedOperatorIds: string[];
    openParens: number[];
    closeParens: number[];
    activeBigNumberTreasureId: string | null;
    replacedNumberCardId: string | null;
    activePowerTreasureId: string | null;
    powerTargetNumberId: string | null;
    activeDoubleTreasureId: string | null;
  }) => void;
}

interface PoolNumberItem {
  id: string;
  value: number;
  label: string;
  isTreasure: boolean;
}

interface ParenPreset {
  label: string;
  open: number[];
  close: number[];
}

function getParenPresets(count: 3 | 4): ParenPreset[] {
  if (count === 3) {
    return [
      { label: 'Sem parênteses', open: [0, 0, 0], close: [0, 0, 0] },
      { label: '(A □ B) □ C', open: [1, 0, 0], close: [0, 1, 0] },
      { label: 'A □ (B □ C)', open: [0, 1, 0], close: [0, 0, 1] },
    ];
  }
  return [
    { label: 'Sem', open: [0, 0, 0, 0], close: [0, 0, 0, 0] },
    { label: '(A □ B) □ C □ D', open: [1, 0, 0, 0], close: [0, 1, 0, 0] },
    { label: 'A □ (B □ C) □ D', open: [0, 1, 0, 0], close: [0, 0, 1, 0] },
    { label: 'A □ B □ (C □ D)', open: [0, 0, 1, 0], close: [0, 0, 0, 1] },
    { label: '(A □ B) □ (C □ D)', open: [1, 0, 1, 0], close: [0, 1, 0, 1] },
    { label: '(A □ B □ C) □ D', open: [1, 0, 0, 0], close: [0, 0, 1, 0] },
    { label: 'A □ (B □ C □ D)', open: [0, 1, 0, 0], close: [0, 0, 0, 1] },
  ];
}

export const ExpressionBuilder: React.FC<ExpressionBuilderProps> = ({
  state,
  onLiveResistanceChange,
  onAttack,
}) => {
  const n = state.playerCount;
  const currentMonster = state.monstersQueue[state.currentMonsterIndex];

  const [numberSlots, setNumberSlots] = useState<(string | null)[]>(() =>
    Array(n).fill(null),
  );
  const [operatorSlots, setOperatorSlots] = useState<(string | null)[]>(() =>
    Array(n - 1).fill(null),
  );
  const [openParens, setOpenParens] = useState<number[]>(() => Array(n).fill(0));
  const [closeParens, setCloseParens] = useState<number[]>(() => Array(n).fill(0));
  const [activeBigNumberTreasureId, setActiveBigNumberTreasureId] = useState<string | null>(
    null,
  );
  const [replacedNumberCardId, setReplacedNumberCardId] = useState<string | null>(null);
  const [activePowerTreasureId, setActivePowerTreasureId] = useState<string | null>(null);
  const [powerTargetNumberId, setPowerTargetNumberId] = useState<string | null>(null);
  const [activeDoubleTreasureId, setActiveDoubleTreasureId] = useState<string | null>(null);

  // Reiniciar estado da montagem quando começar uma nova rodada
  useEffect(() => {
    setNumberSlots(state.playedNumbers.map((p) => p.card.id));
    setOperatorSlots(state.currentOperators.map((o) => o.id));
    setOpenParens(Array(state.playerCount).fill(0));
    setCloseParens(Array(state.playerCount).fill(0));
    setActiveBigNumberTreasureId(null);
    setReplacedNumberCardId(null);
    setActivePowerTreasureId(null);
    setPowerTargetNumberId(null);
    setActiveDoubleTreasureId(null);
  }, [state.round, state.playerCount]);

  const activeBigTreasure: TreasureCardData | null =
    state.tableTreasures.find(
      (t) => t.id === activeBigNumberTreasureId && t.type === 'numero_grande',
    ) ?? null;

  // Cartas numéricas disponíveis no pool atual (considerando substituição por Número Grande)
  const poolNumbers: PoolNumberItem[] = useMemo(() => {
    const items: PoolNumberItem[] = [];
    for (const played of state.playedNumbers) {
      if (activeBigTreasure && played.card.id === replacedNumberCardId) {
        items.push({
          id: activeBigTreasure.id,
          value: activeBigTreasure.value ?? 13,
          label: 'Tesouro ★',
          isTreasure: true,
        });
      } else {
        items.push({
          id: played.card.id,
          value: played.card.value,
          label: played.playerName,
          isTreasure: false,
        });
      }
    }
    return items;
  }, [state.playedNumbers, activeBigTreasure, replacedNumberCardId]);

  const poolNumberMap = useMemo(
    () => new Map(poolNumbers.map((item) => [item.id, item])),
    [poolNumbers],
  );

  const operatorMap = useMemo(
    () => new Map(state.currentOperators.map((op) => [op.id, op])),
    [state.currentOperators],
  );

  const activeResistancesSet = useMemo(
    () =>
      new Set(
        currentMonster.resistances.filter((r) => !r.used).map((r) => r.operator),
      ),
    [currentMonster.resistances],
  );

  // Trocar tesouro Número Grande
  const handleToggleBigNumberTreasure = (treasure: TreasureCardData) => {
    if (activeBigNumberTreasureId === treasure.id) {
      // Desativar: devolver o número original no slot onde o tesouro estava
      const origId = replacedNumberCardId;
      setNumberSlots((prev) =>
        prev.map((id) => (id === treasure.id ? origId : id)),
      );
      setActiveBigNumberTreasureId(null);
      setReplacedNumberCardId(null);
      return;
    }

    // Por padrão, sugere substituir o menor número revelado
    const lowest = [...state.playedNumbers].sort((a, b) => a.card.value - b.card.value)[0];
    const targetCardId = replacedNumberCardId ?? lowest?.card.id ?? null;

    if (!targetCardId) return;

    // Se havia outro tesouro grande ativo, restaura antes
    const prevBigId = activeBigNumberTreasureId;
    setNumberSlots((prev) =>
      prev.map((id) => {
        if (prevBigId && id === prevBigId) return treasure.id;
        if (id === targetCardId) return treasure.id;
        return id;
      }),
    );
    setActiveBigNumberTreasureId(treasure.id);
    setReplacedNumberCardId(targetCardId);
  };

  const handleChangeReplacedNumber = (newTargetCardId: string) => {
    if (!activeBigTreasure || newTargetCardId === replacedNumberCardId) return;
    const oldReplacedId = replacedNumberCardId;
    setNumberSlots((prev) =>
      prev.map((id) => {
        if (id === activeBigTreasure.id) return oldReplacedId;
        if (id === newTargetCardId) return activeBigTreasure.id;
        return id;
      }),
    );
    setReplacedNumberCardId(newTargetCardId);
  };

  const handleTogglePowerTreasure = (treasure: TreasureCardData) => {
    if (activePowerTreasureId === treasure.id) {
      setActivePowerTreasureId(null);
      setPowerTargetNumberId(null);
      return;
    }
    // Por padrão, sugere aplicar ² na maior carta de número disponível no pool
    const bestCandidate = [...poolNumbers].sort((a, b) => b.value - a.value)[0];
    setActivePowerTreasureId(treasure.id);
    setPowerTargetNumberId(bestCandidate?.id ?? null);
  };

  const handleToggleDoubleTreasure = (treasure: TreasureCardData) => {
    setActiveDoubleTreasureId((prev) => (prev === treasure.id ? null : treasure.id));
  };

  // Garantir que o alvo da Potenciação continue válido se o Número Grande substituir a carta alvo
  useEffect(() => {
    if (!activePowerTreasureId) return;
    if (powerTargetNumberId && poolNumberMap.has(powerTargetNumberId)) return;
    const fallback = [...poolNumbers].sort((a, b) => b.value - a.value)[0];
    setPowerTargetNumberId(fallback?.id ?? null);
  }, [activePowerTreasureId, powerTargetNumberId, poolNumberMap, poolNumbers]);

  // Colocar/remover cartas dos slots
  const placeNumberFromPool = (id: string) => {
    if (numberSlots.includes(id)) return;
    const emptyIdx = numberSlots.indexOf(null);
    if (emptyIdx === -1) return;
    setNumberSlots((prev) => prev.map((v, i) => (i === emptyIdx ? id : v)));
  };

  const removeNumberFromSlot = (slotIdx: number) => {
    setNumberSlots((prev) => prev.map((v, i) => (i === slotIdx ? null : v)));
  };

  const placeOperatorFromPool = (id: string) => {
    if (operatorSlots.includes(id)) return;
    const emptyIdx = operatorSlots.indexOf(null);
    if (emptyIdx === -1) return;
    setOperatorSlots((prev) => prev.map((v, i) => (i === emptyIdx ? id : v)));
  };

  const removeOperatorFromSlot = (slotIdx: number) => {
    setOperatorSlots((prev) => prev.map((v, i) => (i === slotIdx ? null : v)));
  };

  const handleClearSlots = () => {
    setNumberSlots(Array(n).fill(null));
    setOperatorSlots(Array(n - 1).fill(null));
    setOpenParens(Array(n).fill(0));
    setCloseParens(Array(n).fill(0));
  };

  const handleAutoFill = () => {
    const remainingNums = poolNumbers
      .map((item) => item.id)
      .filter((id) => !numberSlots.includes(id));
    const remainingOps = state.currentOperators
      .map((op) => op.id)
      .filter((id) => !operatorSlots.includes(id));

    let numCursor = 0;
    let opCursor = 0;
    setNumberSlots((prev) =>
      prev.map((v) => (v === null ? remainingNums[numCursor++] ?? null : v)),
    );
    setOperatorSlots((prev) =>
      prev.map((v) => (v === null ? remainingOps[opCursor++] ?? null : v)),
    );
  };

  const handleReverseOrder = () => {
    setNumberSlots((prev) => [...prev].reverse());
    setOperatorSlots((prev) => [...prev].reverse());
  };

  const adjustOpenParen = (idx: number, delta: number) => {
    setOpenParens((prev) =>
      prev.map((v, i) => (i === idx ? Math.max(0, Math.min(2, v + delta)) : v)),
    );
  };

  const adjustCloseParen = (idx: number, delta: number) => {
    setCloseParens((prev) =>
      prev.map((v, i) => (i === idx ? Math.max(0, Math.min(2, v + delta)) : v)),
    );
  };

  const allSlotsFilled =
    numberSlots.every((id) => id !== null && poolNumberMap.has(id)) &&
    operatorSlots.every((id) => id !== null && operatorMap.has(id));

  const calculation: DamageCalculation | null = useMemo(() => {
    if (!allSlotsFilled) return null;
    const nums = numberSlots.map((id) => poolNumberMap.get(id!)!.value);
    const ops = operatorSlots.map((id) => operatorMap.get(id!)!.symbol);
    const powerTargetIndex =
      activePowerTreasureId && powerTargetNumberId
        ? numberSlots.indexOf(powerTargetNumberId)
        : null;
    return calculateRoundDamage({
      numbers: nums,
      operators: ops,
      openParens,
      closeParens,
      resistances: currentMonster.resistances,
      powerTargetIndex:
        powerTargetIndex !== null && powerTargetIndex >= 0 ? powerTargetIndex : null,
      useDoubleTreasure: Boolean(activeDoubleTreasureId),
      bigNumberTreasureValue: activeBigTreasure?.value ?? null,
    });
  }, [
    allSlotsFilled,
    numberSlots,
    operatorSlots,
    poolNumberMap,
    operatorMap,
    openParens,
    closeParens,
    currentMonster.resistances,
    activePowerTreasureId,
    powerTargetNumberId,
    activeDoubleTreasureId,
    activeBigTreasure,
  ]);

  useEffect(() => {
    onLiveResistanceChange(calculation?.valid ? calculation.triggeredResistance : null);
  }, [calculation?.valid, calculation?.triggeredResistance, onLiveResistanceChange]);

  const presets = getParenPresets(n);

  const handleSubmitAttack = () => {
    if (!calculation?.valid) return;
    onAttack({
      orderedNumberIds: numberSlots as string[],
      orderedOperatorIds: operatorSlots as string[],
      openParens,
      closeParens,
      activeBigNumberTreasureId,
      replacedNumberCardId,
      activePowerTreasureId,
      powerTargetNumberId,
      activeDoubleTreasureId,
    });
  };

  return (
    <section className="felt-zone felt-zone--altar" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
      <div className="felt-zone__header" style={{ marginBottom: 0 }}>
        <h2 className="felt-zone__title">
          <Swords size={16} />
          Altar de Expressão — Conversa Liberada!
        </h2>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleAutoFill}>
            <Wand2 size={14} />
            Auto
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleReverseOrder}>
            <ArrowLeftRight size={14} />
            Inverter
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleClearSlots}>
            <RotateCcw size={14} />
            Limpar
          </button>
        </div>
      </div>

      {/* Mesa de Expressão com Slots + Parênteses */}
      <div className="expr-slots-wrap">
        {numberSlots.map((numId, idx) => {
          const item = numId ? poolNumberMap.get(numId) : undefined;
          const opId = idx < operatorSlots.length ? operatorSlots[idx] : undefined;
          const opCard = opId ? operatorMap.get(opId) : undefined;

          return (
            <React.Fragment key={idx}>
              <div className="expr-num-group">
                {/* Parêntese de abertura antes do número */}
                {idx < n - 1 && (
                  <div className="paren-col">
                    <button
                      type="button"
                      className="paren-btn"
                      title="Adicionar ("
                      onClick={() => adjustOpenParen(idx, 1)}
                      disabled={openParens[idx] >= 2}
                    >
                      +(
                    </button>
                    <span className="paren-display">
                      {'('.repeat(openParens[idx])}
                    </span>
                    <button
                      type="button"
                      className="paren-btn"
                      title="Remover ("
                      onClick={() => adjustOpenParen(idx, -1)}
                      disabled={openParens[idx] === 0}
                    >
                      −
                    </button>
                  </div>
                )}

                {/* Slot do número */}
                {item ? (
                  <NumberCard
                    size="sm"
                    value={item.value}
                    label={item.label}
                    isTreasure={item.isTreasure}
                    squared={Boolean(activePowerTreasureId && powerTargetNumberId === item.id)}
                    onClick={() => removeNumberFromSlot(idx)}
                  />
                ) : (
                  <div className="empty-slot empty-slot--num">
                    <span>Número {idx + 1}</span>
                  </div>
                )}

                {/* Parêntese de fechamento depois do número */}
                {idx > 0 && (
                  <div className="paren-col">
                    <button
                      type="button"
                      className="paren-btn"
                      title="Adicionar )"
                      onClick={() => adjustCloseParen(idx, 1)}
                      disabled={closeParens[idx] >= 2}
                    >
                      +)
                    </button>
                    <span className="paren-display">
                      {')'.repeat(closeParens[idx])}
                    </span>
                    <button
                      type="button"
                      className="paren-btn"
                      title="Remover )"
                      onClick={() => adjustCloseParen(idx, -1)}
                      disabled={closeParens[idx] === 0}
                    >
                      −
                    </button>
                  </div>
                )}
              </div>

              {/* Slot do operador */}
              {idx < operatorSlots.length && (
                <div>
                  {opCard ? (
                    <OperatorCard
                      size="sm"
                      symbol={opCard.symbol}
                      resistedByEnemy={activeResistancesSet.has(opCard.symbol)}
                      onClick={() => removeOperatorFromSlot(idx)}
                    />
                  ) : (
                    <div className="empty-slot empty-slot--op">
                      <span>Op. {idx + 1}</span>
                    </div>
                  )}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Atalhos rápidos de parênteses */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          Atalhos de parênteses:
        </span>
        {presets.map((preset) => {
          const isCurrent =
            preset.open.every((v, i) => v === openParens[i]) &&
            preset.close.every((v, i) => v === closeParens[i]);
          return (
            <button
              key={preset.label}
              type="button"
              className={`btn btn-sm ${isCurrent ? 'btn-primary' : 'btn-ghost'}`}
              style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}
              onClick={() => {
                setOpenParens([...preset.open]);
                setCloseParens([...preset.close]);
              }}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Barra de Ataque (Madeira & Latão) — sempre visível logo abaixo do altar */}
      <div className="action-dock">
        <div style={{ flex: '1 1 280px' }}>
          {!allSlotsFilled ? (
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Posicione todos os números e operadores no altar para calcular o ataque.
            </div>
          ) : calculation && !calculation.valid ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#fca5a5', fontSize: '0.86rem', fontWeight: 600 }}>
              <AlertTriangle size={16} />
              <span>{calculation.error}</span>
            </div>
          ) : calculation ? (
            <>
              <div className="damage-preview__expr">{calculation.expressionString}</div>
              <div className="damage-preview__breakdown">
                {calculation.usedPowerTreasure && calculation.powerTargetValue !== null && (
                  <span style={{ color: '#fde047' }}>
                    Potenciação: <strong>{calculation.powerTargetValue}² = {calculation.powerTargetValue * calculation.powerTargetValue}</strong> •
                  </span>
                )}
                {calculation.usedDoubleTreasure && (
                  <span style={{ color: '#fda4af' }}>
                    Dobro: <strong>resultado × 2</strong> •
                  </span>
                )}
                <span>
                  Resultado:{' '}
                  <strong>
                    {Number.isInteger(calculation.rawResult)
                      ? calculation.rawResult
                      : calculation.rawResult.toFixed(2)}
                  </strong>
                </span>
                {!Number.isInteger(calculation.rawResult) && (
                  <span>→ Arredondado p/ baixo: {calculation.flooredBeforeResistance}</span>
                )}
                {calculation.flooredBeforeResistance <= 0 && (
                  <span style={{ color: '#fca5a5' }}>
                    → Valor ≤ 0 não causa dano
                  </span>
                )}
                {calculation.triggeredResistance && (
                  <span
                    style={{
                      color: '#fca5a5',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontWeight: 700,
                    }}
                  >
                    <ShieldAlert size={14} />
                    Resistência [{OPERATOR_DISPLAY[calculation.triggeredResistance]}] (-50%)
                  </span>
                )}
              </div>
            </>
          ) : null}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {calculation?.valid && (
            <div className="damage-badge">
              <span className="damage-badge__label">Dano</span>
              <span className="damage-badge__value">{calculation.finalDamage}</span>
            </div>
          )}

          <button
            type="button"
            className="btn btn-war btn-lg"
            disabled={!calculation?.valid}
            onClick={handleSubmitAttack}
          >
            <Swords size={20} />
            Atacar!
          </button>
        </div>
      </div>

      {/* Pool de Cartas Disponíveis para Reordenar (clique numa carta do altar para removê-la) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '0.85rem',
        }}
      >
        <div className="pool-tray">
          <div className="pool-tray__title">Números da Rodada</div>
          <div className="cards-row">
            {poolNumbers.map((item) => {
              const isPlaced = numberSlots.includes(item.id);
              return (
                <NumberCard
                  key={item.id}
                  size="sm"
                  value={item.value}
                  label={item.label}
                  isTreasure={item.isTreasure}
                  used={isPlaced}
                  disabled={isPlaced}
                  onClick={() => placeNumberFromPool(item.id)}
                />
              );
            })}
          </div>
        </div>

        <div className="pool-tray">
          <div className="pool-tray__title">Operadores Obrigatórios</div>
          <div className="cards-row">
            {state.currentOperators.map((op) => {
              const isPlaced = operatorSlots.includes(op.id);
              return (
                <OperatorCard
                  key={op.id}
                  size="sm"
                  symbol={op.symbol}
                  resistedByEnemy={activeResistancesSet.has(op.symbol)}
                  used={isPlaced}
                  disabled={isPlaced}
                  onClick={() => placeOperatorFromPool(op.id)}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Tesouros no Centro da Mesa (opcionais, anunciados junto com a expressão) */}
      {state.tableTreasures.length > 0 && (
        <div
          style={{
            padding: '0.8rem',
            borderRadius: '12px',
            background: 'rgba(120, 53, 15, 0.2)',
            border: '1px solid rgba(245, 158, 11, 0.45)',
          }}
        >
          <div
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#fde047',
              marginBottom: '0.6rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Sparkles size={14} />
            TESOUROS DO GRUPO (ANUNCIAR JUNTO COM A EXPRESSÃO)
          </div>

          <div className="cards-row" style={{ alignItems: 'stretch' }}>
            {state.tableTreasures.map((treasure) => {
              const isBig = treasure.type === 'numero_grande';
              const isDouble = treasure.type === 'dobro';
              const isActive = isBig
                ? activeBigNumberTreasureId === treasure.id
                : isDouble
                  ? activeDoubleTreasureId === treasure.id
                  : activePowerTreasureId === treasure.id;

              return (
                <TreasureCard
                  key={treasure.id}
                  size="sm"
                  treasure={treasure}
                  active={isActive}
                  canActivate
                  onToggle={() =>
                    isBig
                      ? handleToggleBigNumberTreasure(treasure)
                      : isDouble
                        ? handleToggleDoubleTreasure(treasure)
                        : handleTogglePowerTreasure(treasure)
                  }
                />
              );
            })}
          </div>

          {activeBigTreasure && (
            <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#fef3c7' }}>
              <span style={{ fontWeight: 600, marginRight: '0.5rem' }}>
                Substituir qual carta revelada por {activeBigTreasure.value}?
              </span>
              <div style={{ display: 'inline-flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                {state.playedNumbers.map((played) => (
                  <button
                    key={played.card.id}
                    type="button"
                    className={`btn btn-sm ${
                      replacedNumberCardId === played.card.id ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() => handleChangeReplacedNumber(played.card.id)}
                  >
                    {played.playerName}: {played.card.value}
                  </button>
                ))}
              </div>
            </div>
          )}
          {activePowerTreasureId && (
            <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#fef3c7' }}>
              <span style={{ fontWeight: 600, marginRight: '0.5rem' }}>
                Aplicar Potenciação (²) em qual número da expressão?
              </span>
              <div style={{ display: 'inline-flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                {poolNumbers.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`btn btn-sm ${
                      powerTargetNumberId === item.id ? 'btn-primary' : 'btn-secondary'
                    }`}
                    onClick={() => setPowerTargetNumberId(item.id)}
                  >
                    {item.label}: {item.value}² (= {item.value * item.value})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
