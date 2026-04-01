const btn = document.createElement('button');
btn.textContent = 'Clear All';
Object.assign(btn.style, {
  position: 'fixed',
  bottom: '16px',
  right: '16px',
  zIndex: '999999',
  padding: '10px 20px',
  fontSize: '14px',
  fontFamily: 'sans-serif',
  backgroundColor: '#6c757d',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
});
btn.addEventListener('mouseenter', () => btn.style.backgroundColor = '#5a6268');
btn.addEventListener('mouseleave', () => btn.style.backgroundColor = '#6c757d');

btn.addEventListener('click', () => {
  btn.textContent = 'Clearing...';
  btn.disabled = true;
  chrome.runtime.sendMessage(
    { action: 'clearAll', hostname: location.hostname },
    () => { btn.textContent = 'Cleared — reloading...'; }
  );
});

document.documentElement.appendChild(btn);
