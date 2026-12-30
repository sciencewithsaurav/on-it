// loads the lettering without holding up the page. If it can't be reached, the game runs in the phone's own fonts
for (const [rel, href] of [['preconnect', 'https://fonts.gstatic.com'], ['stylesheet', 'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;900&family=Figtree:wght@400;500;600;700;800&display=swap']]) {
  const l = document.createElement('link'); l.rel = rel; l.href = href; if (rel === 'preconnect') l.crossOrigin = ''; document.head.append(l);
}
