# Workflow und Projekt-System

## Leitprinzipien
- Contract-First: JSON Contracts sind die Schnittstelle zwischen Python und UI.
- Modularitaet: Jeder Algorithmus ist ein eigenes Modul.
- Trennung der Schichten: Python = ML, Node = API, Web = UI.
- Erweiterbarkeit: Neue Module ohne Aenderungen am Kern.

## Arbeitsablauf (Kurz)
1) Aufgabe in STATUS.md unter "Naechstes" anlegen.
2) Aufgabe nach "In Arbeit" verschieben.
3) Implementieren in kleinen Schritten.
4) Tests/Smoke-Checks ausfuehren.
5) STATUS.md und ggf. ROADMAP.md aktualisieren.
6) Commit mit klarem Scope.

## Modul-Contracts

### Algorithmus-Modul
Pflichtdateien:
- model.py mit fit/predict oder fit/transform
- visualize.py liefert Plot-Specs
- config.py mit DEFAULT_CONFIG
- __init__.py exportiert Modul

Pflichtfunktionen:
- metadata() -> { id, name, type, tags, params }
- fit(X, y, config)
- predict(X) oder transform(X)
- visualize(data, model) -> plots[]

### Dataset-Generator
- generate(params, seed) -> { X, y, metadata }
- deterministisch bei gleichem seed
- Parameter sind dokumentiert

### Result-Contract
- result.schema.json ist verbindlich
- Breaking Changes nur mit neuer Contract-Version

## Definition of Done (DoD)
- Modul ist registriert (registry.py)
- Dokumentation aktualisiert (README/STATUS)
- JSON Output validiert gegen Contract
- Mindestens ein Smoke-Test laeuft lokal

## Modularitaets-Regeln
- Keine UI-Imports in Python
- Keine ML-Logik im Node Server
- Algorithmen duerfen nur common/ nutzen
- Jede neue Abhaengigkeit wird begruendet
- Parameter werden explizit und versioniert

## Status-System
- STATUS.md ist die Quelle fuer "wo stehen wir"
- Max 5 Items gleichzeitig in "In Arbeit"
- Jedes Item ist klein genug fuer 1-2 Tage
