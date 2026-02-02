# Roadmap

## M0 Setup (fertig)
- Repo, Architektur, Grundstruktur
- Basis-Contracts

## M1 MVP Single Run
Ziel: End-to-End Flow fuer einen Algorithmus und einen Datensatz.

Definition of Done:
- Datengenerator (moons) liefert X/y + metadata
- Algorithmus (Logistic Regression) trainiert und liefert Vorhersagen
- Runner gibt JSON im Result-Contract aus
- Node API /api/run laeuft
- UI zeigt Ergebnis-Plot in einem Tab

## M2 Evaluation & Vergleich
Ziel: Metriken und Vergleich zwischen Runs.

Definition of Done:
- Confusion Matrix, Accuracy, ROC/AUC
- /api/compare liefert Vergleichs-Report
- UI Tab fuer Vergleich + Metriken

## M3 Extensibility & Polish
Ziel: Leicht neue Module hinzufuegen und stabiler Betrieb.

Definition of Done:
- Plugin-Discovery fuer Algorithmen und Generatoren
- Caching/Run-History
- Dokumentierte Modul-Checkliste
- Minimal-Tests in Python und Node

## Backlog (Spaeter)
- Mehr Algorithmen (SVM, Random Forest, XGBoost, ...)
- Mehr Dimensionality Reduction (PCA, UMAP, t-SNE)
- Interaktive Controls (Seeds, Params)
