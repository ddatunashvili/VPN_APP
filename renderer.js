document.getElementById('next-proxy').addEventListener('click', () => {
  window.api.nextProxy();
  document.getElementById('status').innerText = 'Status: Connecting to next proxy...';
});

document.getElementById('previous-proxy').addEventListener('click', () => {
  window.api.previousProxy();
  document.getElementById('status').innerText = 'Status: Connecting to previous proxy...';
});

document.getElementById('disconnect-proxy').addEventListener('click', () => {
  window.api.disconnectProxy();
  document.getElementById('status').innerText = 'Status: Disconnected';
});
