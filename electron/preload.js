// preload runs in renderer context with access to node
// we expose nothing — contextIsolation keeps the app secure
window.__electron__ = true;
