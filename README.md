# Quatschphone

Ein Handy mit 18 Apps, die absichtlich unpraktisch sind.

Spielen: https://gori-creator.github.io/quatschphone/

Kein Build nötig: `index.html` im Browser öffnen. `core.js` enthält das gemeinsame Werkzeug, `fx.js` Partikel und Federn, `apps1.js` bis `apps3.js` die Apps, `boot.js` den Startbildschirm.

## Breitseite (`see/`)

Low-Poly-Seeschlacht von oben, allein, zu zweit an einem PC oder online mit Raumcode.

- `kern.js`: Welt, Physik, Kampf, Wirtschaft (ohne Grafik, läuft auch in Node)
- `bild.js`: Zeichnen auf der Leinwand
- `spiel.js`: Steuerung, Netz, Oberfläche, Ton
- `peerjs.min.js`: [PeerJS](https://peerjs.com) 1.5.5 (MIT), verbindet die Browser direkt; nur die Vermittlung läuft über den öffentlichen PeerJS-Dienst. Eigener Dienst: `?peer=host:port`
