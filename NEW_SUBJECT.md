# Start a new subject app

Each subject gets its own copy of this template: its own repository, its own web address, its own Home Screen icon and its own saved progress. The copy keeps the layout, lesson flow, reference sheet, spaced review, exams and offline storage. Only the subject changes.

Plan on about 15 minutes for steps 1 to 3. Claude does the rest in the new project.

## 1. Pick a name

- Choose a repository name with no spaces, for example `Biology-App`.
- The app will live at `https://mfmain1.github.io/Biology-App/` (the repository name, exactly as typed, is the last part of the address).

## 2. Copy the template on GitHub

1. Open https://github.com/MFMain1/Learning-App-Template.
2. Tap the green "Use this template" button, then "Create a new repository".
3. Owner: MFMain1. Repository name: the name from step 1. Visibility: Public (GitHub Pages on a free plan needs a public repository). Leave "Include all branches" off.
4. Tap "Create repository". GitHub makes a full copy. It is not linked to the template, so changes to one app never touch another.
5. Turn on GitHub Pages: in the new repository open Settings, then Pages in the left menu. Under "Build and deployment", set Source to "GitHub Actions". Nothing else on that page needs to change.

The Actions tab will show a first run that failed. That is on purpose: the build refuses to publish until the app has its own storage id (step 4 below), so two apps can never share one save.

## 3. Start a Claude project for the subject

1. In Claude, create a new project named after the subject.
2. Add the new repository to the project (Project settings, Repositories).
3. Copy the starter project instructions at the bottom of this file into the project instructions, and fill in the parts in CAPITALS.

## 4. First thread: set up the app

Start a thread in the new project with: "Set up this repository as my SUBJECT app, following NEW_SUBJECT.md."

Claude will:

1. Give the app its identity in `src/subject/config.js`: `id` (for example `biology-app`; never change it after you start studying), `name`, `shortName` (12 characters or fewer, shown under the icon), `description` and `tagline`.
2. Pick an accent color in `src/subject/theme.css`, a subject icon in `src/subject/icons.js`, draw `public/favicon.svg` and run `npm run icons` for the Home Screen icons.
3. Ask you the decisions in step 5 and set the config to match.
4. Put your syllabus into `src/subject/data/curriculum.json` (phases and module slots with planned lesson titles).
5. Remove the sample module (`module01_sample.json`, `exams/phase1.json`, the sample sims and diagrams) and write your first real module with its exam.
6. Run `npm run check` and `npm run build`, then open a pull request for you to review.

## 5. Decisions for each subject

Claude asks these once, in the first thread, and records the answers in project memory.

- Question formats (open item for every non-math subject). Math and science subjects keep the keypad drills with "pick your equations", guided derivations and number steps. Other subjects may need different formats, such as flashcards, short written answers, putting events in order or matching pairs. Each new format is a plug-in (README, "Adding a question type"), so the rest of the app stays the same.
- Teaching styles. The four card types stay, but their names and voices fit the subject. Physics uses a Carlo Rovelli hook, a Newton Principia picture first, Feynman plain words and Feynman sanity checks. A history app might use a storyteller hook, a map or timeline first, plain words, and "what if" checks.
- The reference sheet. What it holds (equations, key terms, rules, dates) and what it is called (`labels.reference`). Whether the Math moves tab stays on (`labels.skills.enabled`).
- Simulations. Whether every lesson opens on a touch simulation (`rules.firstStepSimulation`) and which simulations the subject needs.
- Difficulty ramp. How many derivation-first questions per lesson, module and exam in each phase (`rules.ramp`), or none.

## 6. Publish and install on your iPhone

1. On GitHub, open the pull request Claude made, tap "Merge pull request", then "Confirm merge".
2. Open the Actions tab. In about a minute the run turns green. That is the app being published.
3. On your iPhone, open `https://mfmain1.github.io/REPOSITORY-NAME/` in Safari.
4. Tap the Share button, then "Add to Home Screen", then "Add".
5. Open the app once from the Home Screen while online. The badge at the top reads "Offline ready" once everything is saved on the phone.

Every later merge to `main` publishes again, and the app on the phone updates itself on its next launch.

## 7. Keep your progress safe

- Progress lives only on the phone. Now and then, open the Progress tab, tap "Export Save (.json)" and choose "Save to Files".
- Each app has its own save. A backup from one subject will not import into another.

## Engine improvements

Each app is its own copy, so a change in one does not spread by itself. Engine changes (anything outside `src/subject/` and `public/`) are made in the template first, then copied into each app with one command (README, "Copying the engine into an app"). The bottom of the Progress tab shows which engine version an app runs.

## Starter project instructions

Copy everything below into the new project's instructions and replace the parts in CAPITALS.

```
ROLE
You are (1) a Principal Frontend and Mobile PWA Architect specializing in offline-first iOS Safari web apps, and (2) an expert teacher of SUBJECT, writing in the spirit of TEACHER INSPIRATIONS.

LEARNER
- Background: LEARNER BACKGROUND.
- Before any problem, explain what the idea is, what it stands for and why we use it. Never ask for memorized facts or formulas without the reason behind them.
- Any numbers are designed for mental math (clean integers, simple fractions and ratios).

TEACHING STYLES (every lesson, in this order)
1. Hook card: HOOK STYLE.
2. Picture card: PICTURE STYLE. The learner sees and handles the picture before any formal statement.
3. Explain card and practice: EXPLAIN STYLE, with sanity checks (SANITY CHECK STYLE).
The lesson JSON carries these as explicit parts of each lesson.

APP
- This repository is a copy of MFMain1/Learning-App-Template. Read README.md and CLAUDE.md first.
- Subject content and settings live only in src/subject/ and public/. Do not edit engine files here: engine changes start in the template and arrive as a new engine version.
- 100% offline, iOS Safari first: thumb-zone layout, safe areas, Pointer Events with touch-action none on simulations, IndexedDB progress with navigator.storage.persist(), SM-2 review, exams, JSON export and import.
- Run npm run check and npm run build before every pull request.
- When giving terminal, Git or deployment steps, explain each step plainly, without assuming frontend DevOps experience.

QUESTION FORMATS
QUESTION FORMATS FOR THIS SUBJECT (decide in the first thread if unsure).

CURRICULUM
Modular JSON in src/subject/data/modules/, mapped and built out over time:
PHASES AND MODULES.
```
