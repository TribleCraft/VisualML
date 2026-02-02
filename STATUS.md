# Projektstatus VisualML

Stand: 2026-02-02

Kurzbeschreibung: Plattform zum Visualisieren, Vergleichen und Verstehen von ML-Algorithmen.

## Aktueller Stand
- Architektur dokumentiert: ARCHITEKTUR.md
- Algorithmen-Liste in README.md
- Grundstruktur fuer Python Engine, Node Server und Web UI angelegt
- JSON Contracts (result, dataset) vorhanden

## Board (Kanban)

### In Arbeit
- (leer)

### Naechstes
- [ ] Datengenerator: moons + train/test split
- [ ] Algorithmus: Logistic Regression (MVP) mit Plot-Spec
- [ ] Node API: /api/run
- [ ] Web UI: Tabs + Plot-Rendering

### Spaeter
- [ ] Evaluation: Confusion Matrix, ROC/AUC, Reports
- [ ] Vergleich: mehrere Runs + Vergleichs-Tab
- [ ] Caching von Runs + Run-History
- [ ] Plugin-Mechanismus fuer Generatoren/Algorithmen
- [ ] Export (JSON/PNG)

### Erledigt
- [x] Repo Setup, Architektur, Skeleton
- [x] Python Registry mit Auto-Discovery verbinden
- [x] Node API: /api/algorithms
- [x] Web UI: Algorithmen-Liste + Suche (statisch)

## Offene Fragen
- Plot-Stack: Plotly vs Vega-Lite?
- Python-Run-Mode: CLI only oder FastAPI Service?
- Persistenz: Runs nur in Memory oder auf Disk?

## Risiken/Blocker
- (keine)
