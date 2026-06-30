export const CONFIG = {
  targetColumnNames: ['closed', 'concluido', 'done', 'completed', 'finalizado'],
  selectors: {
    column: ['[data-testid="board-list"]', '.board-list-component', '.board'],
    title: ['[data-testid="boardlist-title"]', '.board-title', '.board-title-text'],
    cardList: [
      '[data-testid="board-list-cards"]',
      '[data-testid="tree-root-wrapper"]',
      '.board-list',
      'ul.board-list',
    ],
    card: ['[data-testid="board-card"]', '.board-card'],
    issueLink: ['a[href*="/-/issues/"]', 'a[href*="/issues/"]'],
  },
  timings: {
    confettiDurationMs: 2600,
    celebrationCooldownMs: 1000,
    boardScanDebounceMs: 150,
    columnSyncDebounceMs: 80,
  },
  sound: {
    enabled: true,
    notes: [523.25, 659.25, 783.99, 1046.5],
    noteSpacingSeconds: 0.11,
  },
  confetti: {
    enabled: true,
    colors: ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#5ac8fa', '#af52de', '#ff2d55'],
    particleCount: 160,
  },
};
