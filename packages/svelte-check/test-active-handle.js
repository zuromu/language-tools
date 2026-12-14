// Preloaded with `node -r` by test-flush.js. Keeps the event loop alive the way
// an undisposed dependency handle does (Vite's Sass worker, for example), so
// svelte-check has to exit on its own instead of waiting for an empty loop.
setInterval(() => {}, 1000);
