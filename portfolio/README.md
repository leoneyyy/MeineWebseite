# Portfolio – Leon Schlender

Persönliche Portfolio-Seite im VHS-Stil: eine Nachtfahrt durch einen Tunnel, ein Regal mit Videokassetten (jedes Projekt ist ein Tape) und „Über mich“ in einem großen Röhrenfernseher. Gebaut mit [three.js](https://threejs.org/), ohne Build-Schritt.

## Ordnerstruktur

```
portfolio/
├── index.html            Gerüst der Seite: Abschnitte und Projektansichten
├── css/                  ein Stylesheet pro Bereich
│   ├── base.css          Farben, Schriften, Rauschen
│   ├── nav.css           Navigation oben
│   ├── hero.css          Nachtfahrt
│   ├── tapes.css         Regal mit den Kassetten
│   ├── about.css         Röhrenfernseher „Über mich“
│   ├── room.css          Late Checkout: das Hotelzimmer
│   ├── room-tv.css       Fernseher im Zimmer
│   ├── project.css       Projektseite als Videohülle
│   ├── solar.css         Sonnensystem
│   ├── eventmate.css     Eventmate-App
│   └── transition.css    Übergang in die Projekte
├── js/                   ein Skript pro Bereich, in dieser Reihenfolge geladen
│   ├── vendor.js         lädt three.js und Zusatzmodule
│   ├── core.js           gemeinsame Helfer, Projektliste, Vorschaubilder, Modell-Lader
│   ├── hero.js           Tunnel, Kamera, Nachbearbeitung (Fisheye, Farbränder)
│   ├── cars.js           Automodelle, Räder, Lack, Gegner, Zufallsauswahl
│   ├── tapes.js          Regal, Hüllen, Kassetten, Rekorder, Einlegen
│   ├── room.js           Hotelzimmer im PS1-Look
│   ├── solar.js          Sonnensystem
│   ├── eventmate.js      Nachbau der Eventmate-App
│   ├── transition.js     in den Bildschirm hineingezogen werden
│   ├── room-tv.js        Bilder im Zimmer-Fernseher
│   ├── vcr.js            VCR-Filter über den Projektansichten
│   ├── about.js          Röhrenfernseher ein- und ausschalten
│   └── main.js           Größen anpassen, gemeinsame Bildschleife
└── assets/
    ├── models/           Zimmer und Autos (glTF als JSON)
    ├── textures/solar/   Planeten-Texturen
    └── img/              Bilder
```

Die Skripte in `js/` teilen sich einen gemeinsamen Gültigkeitsbereich und werden in der Reihenfolge aus `index.html` geladen. Etwas, das beim Laden sofort gebraucht wird, muss deshalb in einer früheren Datei stehen (meist `core.js`).

## Lokal starten

Die Seite lädt Dateien nach, darum braucht sie einen kleinen Webserver (Doppelklick auf `index.html` reicht nicht):

```bash
cd portfolio
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

## Veröffentlichen

GitHub Pages: in den Repo-Einstellungen unter **Settings → Pages** den Branch wählen, Ordner `/ (root)`. Die Seite liegt dann unter `…github.io/<repo>/portfolio/`.

## Credits

- Auto-Modelle (Sketchfab, für das Web verkleinert und umgefärbt): „Nissan Skyline“ von soujagah (CC BY 4.0), „Toyota Supra MK IV (1994)“ von Martin Trafas (CC BY 4.0), „Porsche 911 GT3“ von ChevroletSS (CC BY 4.0), „LB-WORKS Ferrari F40 – FREE“ von bohmerang (CC BY-NC-SA 4.0; das angepasste Modell steht unter derselben Lizenz)
- Planeten-Texturen: Solar System Scope (CC BY 4.0)
- three.js (MIT)
