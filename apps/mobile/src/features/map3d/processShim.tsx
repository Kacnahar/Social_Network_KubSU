// Временная заплатка (2026-12-08): библиотека three при загрузке на телефоне вызывает process.emitWarning,
// которого в React Native нет, и приложение падает ещё до первого экрана. Здесь — пустая замена.
// Подключается первой строкой в Map3DScreen.tsx, до импорта сцены.
const proc = (globalThis as { process?: { emitWarning?: (...args: unknown[]) => void } }).process;
if (proc && typeof proc.emitWarning !== 'function') proc.emitWarning = () => {};
export {};
