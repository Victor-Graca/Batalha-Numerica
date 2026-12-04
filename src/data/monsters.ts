import type { MonsterDefinition, MonsterTier } from '../types/game';

export const TIER_LABELS: Record<MonsterTier, string> = {
  criatura: 'Criatura',
  guardiao: 'Guardião',
  entidade: 'Entidade Lendária',
};

export const TIER_ORDER: MonsterTier[] = ['criatura', 'guardiao', 'entidade'];

/**
 * Catálogo de seres mitológicos (PLACEHOLDERS).
 *
 * Como substituir quando as mitologias e pixel arts estiverem prontas:
 * 1. Salve a arte final gerada pelo `pixelArt.py` dentro de `personagens_pixel_art/`
 * 2. Preencha `imageSrc: '/personagens_pixel_art/nome_do_arquivo.png'`
 * 3. Atualize `name`, `mythologyName` e `lore` com o conteúdo definitivo.
 *
 * As faixas de pontos de vida seguem estritamente a tabela de `jogo_resumo.md`:
 * - Criatura:          80–100 (3 jogadores) | 150–180 (4 jogadores)
 * - Guardião:         140–180 (3 jogadores) | 250–300 (4 jogadores)
 * - Entidade lendária: 220–260 (3 jogadores) | 400–450 (4 jogadores)
 */
export const MONSTER_CATALOG: MonsterDefinition[] = [
  // ===================== MITOLOGIA PLACEHOLDER A =====================
  {
    id: 'mito-a-criatura',
    name: 'Criatura Ancestral [A]',
    tier: 'criatura',
    mythologyId: 'mitologia-a',
    mythologyName: 'Mitologia A (Placeholder)',
    hpRange3Players: [80, 100],
    hpRange4Players: [150, 180],
    defaultResistances: [],
    lore: '[Placeholder de história — Mitologia A] Relatos antigos descrevem esta criatura menor rondando as fronteiras esquecidas do mundo mortal. Substitua este texto pela origem mitológica oficial.',
    imageSrc: undefined,
    placeholderEmblem: 'I',
    mythologyAccent: '#38bdf8',
  },
  {
    id: 'mito-a-guardiao',
    name: 'Minotauro',
    tier: 'guardiao',
    mythologyId: 'mitologia-a',
    mythologyName: 'Mitologia Grega',
    hpRange3Players: [140, 180],
    hpRange4Players: [250, 300],
    defaultResistances: ['+'],
    lore: 'Criatura com corpo de homem e cabeça de touro aprisionada no Labirinto de Creta, construído por Dédalo a mando do rei Minos.',
    imageSrc: '/personagens_pixel_art/Minotauro.png',
    placeholderEmblem: 'II',
    mythologyAccent: '#38bdf8',
  },
  {
    id: 'mito-a-entidade',
    name: 'Entidade Soberana [A]',
    tier: 'entidade',
    mythologyId: 'mitologia-a',
    mythologyName: 'Mitologia A (Placeholder)',
    hpRange3Players: [220, 260],
    hpRange4Players: [400, 450],
    defaultResistances: ['x', '+'],
    lore: '[Placeholder de história — Mitologia A] Divindade primordial reverenciada em mitos de criação e tempestade. Seu poder exige estratégia e união absoluta do grupo. Substitua este texto pela história oficial.',
    imageSrc: undefined,
    placeholderEmblem: 'III',
    mythologyAccent: '#38bdf8',
  },

  // ===================== MITOLOGIA PLACEHOLDER B =====================
  {
    id: 'mito-b-criatura',
    name: 'Criatura das Sombras [B]',
    tier: 'criatura',
    mythologyId: 'mitologia-b',
    mythologyName: 'Mitologia B (Placeholder)',
    hpRange3Players: [80, 100],
    hpRange4Players: [150, 180],
    defaultResistances: [],
    lore: '[Placeholder de história — Mitologia B] Espírito errante citado em contos folclóricos e crônicas noturnas. Apesar de menor na hierarquia mítica, sua agilidade desafia guerreiros despreparados.',
    imageSrc: undefined,
    placeholderEmblem: 'IV',
    mythologyAccent: '#a78bfa',
  },
  {
    id: 'mito-b-guardiao',
    name: 'Guardião da Chama [B]',
    tier: 'guardiao',
    mythologyId: 'mitologia-b',
    mythologyName: 'Mitologia B (Placeholder)',
    hpRange3Players: [140, 180],
    hpRange4Players: [250, 300],
    defaultResistances: ['x'],
    lore: '[Placeholder de história — Mitologia B] Sentinela lendário forjado para proteger relíquias sagradas contra mortais ambiciosos. Substitua este trecho pela narrativa da mitologia escolhida.',
    imageSrc: undefined,
    placeholderEmblem: 'V',
    mythologyAccent: '#a78bfa',
  },
  {
    id: 'mito-b-entidade',
    name: 'Entidade do Crepúsculo [B]',
    tier: 'entidade',
    mythologyId: 'mitologia-b',
    mythologyName: 'Mitologia B (Placeholder)',
    hpRange3Players: [220, 260],
    hpRange4Players: [400, 450],
    defaultResistances: ['x', '-'],
    lore: '[Placeholder de história — Mitologia B] Ser supremo que rege ciclos de destino e equilíbrio cósmico nas lendas antigas. Substitua este espaço pela descrição histórica definitiva.',
    imageSrc: undefined,
    placeholderEmblem: 'VI',
    mythologyAccent: '#a78bfa',
  },

  // ===================== MITOLOGIA PLACEHOLDER C =====================
  {
    id: 'mito-c-criatura',
    name: 'Criatura da Floresta [C]',
    tier: 'criatura',
    mythologyId: 'mitologia-c',
    mythologyName: 'Mitologia C (Placeholder)',
    hpRange3Players: [80, 100],
    hpRange4Players: [150, 180],
    defaultResistances: [],
    lore: '[Placeholder de história — Mitologia C] Fera mística nascida de antigas fábulas sobre a natureza selvagem. Espaço reservado para apresentar a origem cultural desta criatura.',
    imageSrc: undefined,
    placeholderEmblem: 'VII',
    mythologyAccent: '#34d399',
  },
  {
    id: 'mito-c-guardiao',
    name: 'Guardião das Marés [C]',
    tier: 'guardiao',
    mythologyId: 'mitologia-c',
    mythologyName: 'Mitologia C (Placeholder)',
    hpRange3Players: [140, 180],
    hpRange4Players: [250, 300],
    defaultResistances: ['-'],
    lore: '[Placeholder de história — Mitologia C] Protetor colossal das águas profundas que testa a coragem de navegantes e heróis. Substitua este texto pelo mito correspondente.',
    imageSrc: undefined,
    placeholderEmblem: 'VIII',
    mythologyAccent: '#34d399',
  },
  {
    id: 'mito-c-entidade',
    name: 'Entidade do Trovão [C]',
    tier: 'entidade',
    mythologyId: 'mitologia-c',
    mythologyName: 'Mitologia C (Placeholder)',
    hpRange3Players: [220, 260],
    hpRange4Players: [400, 450],
    defaultResistances: ['/', '+'],
    lore: '[Placeholder de história — Mitologia C] Figura lendária dos céus temida e reverenciada através de gerações. Espaço reservado para contar brevemente a história desta divindade.',
    imageSrc: undefined,
    placeholderEmblem: 'IX',
    mythologyAccent: '#34d399',
  },

  // ===================== MITOLOGIA PLACEHOLDER D =====================
  {
    id: 'mito-d-criatura',
    name: 'Criatura das Areias [D]',
    tier: 'criatura',
    mythologyId: 'mitologia-d',
    mythologyName: 'Mitologia D (Placeholder)',
    hpRange3Players: [80, 100],
    hpRange4Players: [150, 180],
    defaultResistances: [],
    lore: '[Placeholder de história — Mitologia D] Ser enigmático mencionado em inscrições antigas e pergaminhos perdidos. Substitua este placeholder pela história real da mitologia escolhida.',
    imageSrc: undefined,
    placeholderEmblem: 'X',
    mythologyAccent: '#fbbf24',
  },
  {
    id: 'mito-d-guardiao',
    name: 'Guardião da Cidadela [D]',
    tier: 'guardiao',
    mythologyId: 'mitologia-d',
    mythologyName: 'Mitologia D (Placeholder)',
    hpRange3Players: [140, 180],
    hpRange4Players: [250, 300],
    defaultResistances: ['/'],
    lore: '[Placeholder de história — Mitologia D] Vigia imortal de templos antigos, conhecido por enigmas e provas de astúcia. Substitua este texto pela história mitológica oficial.',
    imageSrc: undefined,
    placeholderEmblem: 'XI',
    mythologyAccent: '#fbbf24',
  },
  {
    id: 'mito-d-entidade',
    name: 'Entidade Solar [D]',
    tier: 'entidade',
    mythologyId: 'mitologia-d',
    mythologyName: 'Mitologia D (Placeholder)',
    hpRange3Players: [220, 260],
    hpRange4Players: [400, 450],
    defaultResistances: ['x', '/'],
    lore: '[Placeholder de história — Mitologia D] Divindade maior associada à luz, à ordem e ao renascimento. Espaço reservado para apresentar o contexto mitológico definitivo.',
    imageSrc: undefined,
    placeholderEmblem: 'XII',
    mythologyAccent: '#fbbf24',
  },
];
