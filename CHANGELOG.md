# Engine changelog

The engine is everything outside `src/subject/` and `public/`. Its version is in `engine.json`, it shows at the bottom of the Progress tab, and it is separate from each app's own version in `package.json`.

How the number moves: the last part goes up for a fix, the middle part for something new, and the first part when the save changes shape or an app needs a change by hand to take the update.

## 1.1.0 · 31Dec2026

- Simulation and diagram colors can be set per app in the config (`theme.simColors`, `theme.diagramColors`). Apps that leave them out look the same as before.
- Content check messages use the app's own card names.
- The engine has a version number, this changelog, and a command that copies it into an app (`npm run engine:preview`, `npm run engine:apply`).
- The Progress tab shows the engine version.

## 1.0.0 · 08Dec2026

- First engine, taken out of Physics Mastery: lessons, guided questions, spaced review, exams, reference sheet, backups and offline use, with the subject in one folder.
