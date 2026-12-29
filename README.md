# Polarglöd

En vertikal arkadshooter i polarnatten, byggd för iPhone som PWA. Spela på https://fce.github.io/polarglod/

## Installera på iPhone

Öppna adressen i Safari, tryck på Dela och välj Lägg till på hemskärmen. Efter första laddningen fungerar spelet utan nät.

## Filer

- `index.html`: sida, menyer och kiosk
- `game.js`: spelregler, banor, fiender och styrning
- `gfx.js`: 3D-grafiken
- `art.js`: enklare 2D-grafik som används om 3D inte stöds
- `fonts.css`: spelets egna typsnitt, Polar Block och Polar Text
- `audio.js`: musik och ljudeffekter
- `three.js`: biblioteket three.js 0.187.0 (MIT-licens)
- `sw.js`: offline-stöd

## Ändra och prova

Inget byggsteg behövs. Kör `python3 -m http.server` i mappen och öppna http://localhost:8000

Höj versionen överst i `sw.js` när du ändrar något, annars visar telefonen den gamla versionen.
