export const CONFIG = {
  targetColumnNames: ['closed', 'concluido', 'done', 'completed', 'finalizado'],
  projects: [
    {
      label: 'Sementes',
      color: '#16a34a',
      icon: 'https://gitlab.com/uploads/-/system/group/avatar/135420440/sementes.png',
      repoA: { label: 'Plugin',    url: 'https://gitlab.com/eita/sementes' },
      repoB: { label: 'Relatório', url: 'https://gitlab.com/soltec_ufrj/sementes/relatorios-araca-e-alecrim' },
      board: 'https://gitlab.com/soltec_ufrj/sementes/sementes-ticdemos/-/boards',
      prod:  null, // URL em produção
    },
    {
      label: 'Roça',
      color: '#d97706',
      icon: 'https://gitlab.com/uploads/-/system/group/avatar/135420404/LogoRoca.png',
      repoA: { label: 'Front', url: 'https://gitlab.com/soltec_ufrj/roca/roca-frontend-public' },
      repoB: { label: 'Back',  url: 'https://gitlab.com/soltec_ufrj/roca/roca-backend-public' },
      board: 'https://gitlab.com/soltec_ufrj/roca',
      prod:  null,
    },
    {
      label: 'Biribá',
      color: '#7c3aed',
      icon: '🌳',
      repoA: { label: 'Front', url: 'https://gitlab.com/soltec_ufrj/biriba/paa-frontend' },
      repoB: { label: 'Back',  url: 'https://gitlab.com/soltec_ufrj/biriba/paa-backend' },
      board: 'https://gitlab.com/soltec_ufrj/biriba',
      prod:  null,
    },
  ],
  globalLinks: [
    { label: 'SOLTEC GitLab',       url: 'https://gitlab.com/soltec_ufrj' },
    { label: 'Board geral',          url: 'https://gitlab.com/groups/soltec_ufrj/-/boards' },
    { label: 'Cesta Agroecológica',  url: 'https://cestaagroecologica.com.br' },
  ],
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
