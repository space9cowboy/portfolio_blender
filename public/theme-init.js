// Pose le thème jour / nuit sur <html> avant le premier affichage, sinon le fond reste clair
// jusqu'au chargement de React. Fichier à part (et non script en ligne) : la CSP n'autorise que
// les scripts servis par le site. Même clé et même règle que src/store/useAppStore.ts.
;(() => {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem('portfolio-settings') ?? 'null')?.state?.theme
  } catch {
    // localStorage bloqué ou contenu invalide : on suit le réglage du système.
  }
  const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day'
  document.documentElement.dataset.theme = saved === 'day' || saved === 'night' ? saved : system
})()
