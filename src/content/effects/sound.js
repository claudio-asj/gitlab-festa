let audioContext = null;
let isPrimed = false;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }

  if (!audioContext || audioContext.state === 'closed') {
    audioContext = new AudioContextClass();
  }

  return audioContext;
}

export function primeCelebrationSound() {
  if (isPrimed) {
    return;
  }

  isPrimed = true;

  const unlockAudio = async () => {
    const context = getAudioContext();
    if (!context || context.state !== 'suspended') {
      return;
    }

    try {
      await context.resume();
    } catch (error) {
      console.warn('Nao foi possivel preparar o audio da extensao:', error);
    }
  };

  window.addEventListener('pointerdown', unlockAudio, { passive: true, once: true });
  window.addEventListener('keydown', unlockAudio, { once: true });
}

export async function playCelebrationSound(config) {
  if (!config.sound.enabled) {
    return;
  }

  try {
    const context = getAudioContext();
    if (!context) {
      return;
    }

    if (context.state === 'suspended') {
      await context.resume();
    }

    config.sound.notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();
      const startAt = context.currentTime + index * config.sound.noteSpacingSeconds;

      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      gainNode.gain.setValueAtTime(0.0001, startAt);
      gainNode.gain.exponentialRampToValueAtTime(0.28, startAt + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.35);

      oscillator.start(startAt);
      oscillator.stop(startAt + 0.4);
    });
  } catch (error) {
    console.warn('Nao foi possivel tocar o som da festa:', error);
  }
}
