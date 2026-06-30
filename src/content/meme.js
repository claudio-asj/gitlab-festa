function show() {
  const overlay = document.createElement('div');
  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    background: 'rgba(0,0,0,0.75)',
    zIndex: '2147483647',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  });

  const img = document.createElement('img');
  img.src = 'https://media.tenor.com/x-YvNUa0UPQAAAAM/james-doakes-james-doakes-sus-face.gif';
  img.alt = '';
  Object.assign(img.style, {
    maxWidth: '80vw',
    maxHeight: '80vh',
    borderRadius: '8px',
    boxShadow: '0 0 60px rgba(0,0,0,0.8)',
    pointerEvents: 'none',
  });

  overlay.appendChild(img);
  document.body.appendChild(overlay);

  function dismiss() {
    overlay.remove();
    document.removeEventListener('keydown', onKeydown);
  }

  function onKeydown(e) {
    if (e.key === 'Escape') dismiss();
  }

  overlay.addEventListener('click', dismiss);
  document.addEventListener('keydown', onKeydown);
}

show();
