// Applies the saved theme before first paint (dark is the brand default) so the page never flashes light.
// Loaded as a file, not inline, so the Content-Security-Policy can stay script-src 'self'.
try {
  if (localStorage.getItem('weirwood-theme') !== 'light') document.documentElement.classList.add('dark')
} catch {
  document.documentElement.classList.add('dark')
}
