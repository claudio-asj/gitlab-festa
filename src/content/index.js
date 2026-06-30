import { CONFIG } from './config.js';
import { launchConfetti } from './effects/confetti.js';
import { playCelebrationSound, primeCelebrationSound } from './effects/sound.js';
import { createBoardMonitor } from './gitlab/board-monitor.js';

const state = {
  lastCelebrationAt: 0,
};

function celebrate() {
  if (document.visibilityState === 'hidden') {
    return;
  }

  const now = Date.now();
  if (now - state.lastCelebrationAt < CONFIG.timings.celebrationCooldownMs) {
    return;
  }

  state.lastCelebrationAt = now;
  launchConfetti(CONFIG);
  void playCelebrationSound(CONFIG);
}

function initialize() {
  primeCelebrationSound();

  const boardMonitor = createBoardMonitor({
    config: CONFIG,
    onCelebrate: celebrate,
  });

  boardMonitor.start();
}

initialize();
