# Architektur - VisualML

Ziel: Eine modulare Plattform, um ML-Algorithmen zu visualisieren, zu vergleichen und mit einem Datengenerator zu testen. Jeder Algorithmus bekommt sein eigenes Python-Modul, der Node.js Server liefert eine Web-UI mit Tabs und orchestriert Ausfuehrungen.

## Leitprinzipien
- Modulare Python-Algorithmen (je Algorithmus eigener Ordner)
- Einheitliche Schnittstelle (fit/predict/transform/visualize)
- Einheitliches Ergebnisformat (JSON Contract)
- Trennung von Engine (Python) und UI (Node/Web)
- Erweiterbarkeit ohne Kerncode zu aendern

## Grobuebersicht
1) Python Engine
- Laedt Algorithmen ueber Registry
- Erzeugt Daten ueber Generatoren
- Fuehrt Training, Inferenz, Evaluation aus
- Liefert Visualisierungsdaten (z. B. Plotly/Vega Specs)

2) Node.js Server (BFF)
- Stellt HTTP API fuer Browser bereit
- Startet die Python Engine als Prozess (CLI) oder ruft einen Python-Service
- Cacht Ergebnisse und Runs

3) Web UI
- Tabs: Algorithmen, Datengenerator, Vergleich, Metriken, Export
- Visualisierung von Daten, Modellen, Decision Boundaries, Metriken

## Vorgeschlagene Verzeichnisstruktur

```
VisualML/
  README.md
  ARCHITEKTUR.md
  contracts/
    result.schema.json
    dataset.schema.json
  python/
    visualml/
      __init__.py
      registry.py
      runner.py
      common/
        types.py
        io.py
        plotting.py
      data/
        generators/
          blobs.py
          moons.py
          circles.py
          regression_1d.py
        preprocessing/
          split.py
          scaling.py
      evaluation/
        metrics.py
        reports.py
      algorithms/
        linear_regression/
          __init__.py
          model.py
          visualize.py
          config.py
        logistic_regression/
          __init__.py
          model.py
          visualize.py
          config.py
        svm/
          __init__.py
          model.py
          visualize.py
          config.py
        ...
  server/
    package.json
    src/
      index.js
      routes/
        algorithms.js
        datasets.js
        run.js
        compare.js
      services/
        pythonRunner.js
        cache.js
  web/
    package.json
    src/
      App.jsx
      tabs/
        AlgorithmsTab.jsx
        DataTab.jsx
        CompareTab.jsx
        MetricsTab.jsx
      components/
        Plot.jsx
        RunPanel.jsx
```

## Python Engine (Modular)

### Standard-Interface fuer Algorithmen
Jeder Algorithmus implementiert eine gemeinsame Schnittstelle, z. B.:
- `fit(X, y, config)`
- `predict(X)` oder `transform(X)`
- `visualize(data, model)` -> Plot Specs
- `metadata()` -> Name, Typ, Param-Liste, Tags

### Registry
`registry.py` sammelt alle Algorithmen automatisch (z. B. durch Eintrag in `algorithms/*/__init__.py`).

### Daten-Generatoren
`data/generators/*` liefert reproduzierbare Datensaetze inkl. Ground Truth.

### Evaluation
`evaluation/metrics.py` bietet Metriken (Accuracy, RMSE, ROC/AUC, etc.).
`evaluation/reports.py` generiert eine Report-Struktur fuer die UI.

### Ergebnis-Contract (JSON)
Einheitliches Ergebnisformat fuer die UI:

```
{
  "run_id": "uuid",
  "algorithm": { "id": "svm", "name": "Support Vector Machine" },
  "dataset": { "id": "moons", "params": { "n": 500 } },
  "metrics": { "accuracy": 0.92, "roc_auc": 0.95 },
  "plots": [
    { "id": "decision_boundary", "type": "plotly", "spec": { ... } },
    { "id": "confusion_matrix", "type": "heatmap", "spec": { ... } }
  ],
  "artifacts": { "model_path": "..." }
}
```

## Node.js Server

### Rollen
- API fuer Browser (BFF)
- Startet Python Engine (CLI) oder ruft einen Python-Service
- Normalisiert/validiert Daten gegen `contracts/`

### API Vorschlag
- `GET /api/algorithms` -> Liste + Metadaten
- `GET /api/datasets` -> Generatoren + Parameter
- `POST /api/run` -> Algorithmus + Dataset + Params -> Run
- `POST /api/compare` -> mehrere Runs + Vergleichsreport
- `GET /api/run/:id` -> Ergebnis abrufen

### Python Aufruf (MVP)
Node startet Python mit JSON Input und liest JSON Output:

```
python -m visualml.runner --algo svm --dataset moons --params '{...}'
```

Alternative spaeter: Python als FastAPI Service laufen lassen.

## Web UI

### Tabs
- Algorithmen: Auswahl + Parameter
- Datengenerator: Generator + Preview
- Vergleich: mehrere Runs nebeneinander
- Metriken: ROC, AUC, Confusion Matrix, etc.

### Visualisierung
- Plotly oder Vega-Lite Specs aus der Python Engine
- Wiederverwendbares `Plot`-Component

## Datenfluss
1) UI waehlt Algorithmus + Dataset + Params
2) Node nimmt Request an, startet Python
3) Python generiert Daten, trainiert, evaluiert, liefert JSON
4) Node cached und sendet Ergebnis an UI
5) UI rendert Plots und Metriken

## Erweiterung: Neuen Algorithmus hinzufuegen
1) Ordner unter `python/visualml/algorithms/<algo_id>/` anlegen
2) `model.py` mit Interface implementieren
3) `visualize.py` liefert Plot Specs
4) Algorithmus in `registry.py` registrieren
5) Optional: Demo-Config in `config.py`

## Vergleichslogik
- `compare.js` nimmt mehrere Run-IDs
- UI zeigt Metriken in Tabellen + gemeinsame Plots
- Optionale Normalisierung auf gleichen Datensatz

## Testing (Minimal)
- Python: Unit Tests fuer Registry, Generatoren, Metriken
- Node: API Tests fuer Run/Compare
- UI: Smoke Tests fuer Tabs und Plot Rendering

## Startpunkt fuer Implementierung (MVP)
1) Contracts definieren
2) Python Registry + 2 Algorithmen (z. B. Logistic Regression, KNN)
3) Node API `/api/run`
4) UI: Algorithmen Tab + Plot
