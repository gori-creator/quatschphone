# Quatschphone

Ein Handy mit 18 Apps, die absichtlich unpraktisch sind.

Spielen: https://gori-creator.github.io/quatschphone/

Kein Build nötig: `index.html` im Browser öffnen. `core.js` enthält das gemeinsame Werkzeug, `fx.js` Partikel und Federn, `apps1.js` bis `apps3.js` die Apps, `boot.js` den Startbildschirm.

## Zwielicht (`zwielicht/`)

Koop-Rätsel für zwei: Sol lebt nur im Licht, Nox nur im Schatten. Sechzehn Räume, an einem Gerät oder online mit Raumcode.

- `regeln.js`: Räume, Licht, Bewegung, Gegner (ohne Grafik, läuft auch in Node)
- `bild.js`, `bild2.js`: Lichtkarte, Modelle, Kamera, Nachbearbeitung (WebGL)
- `spiel.js`: Steuerung, Netz, Ton, Oberfläche
- three.js und PeerJS kommen aus `see/`

## Breitseite (`see/`)

Low-Poly-Seeschlacht von oben, allein, zu zweit an einem PC oder online mit Raumcode.

- `kern.js`: Welt, Physik, Kampf, Wirtschaft (ohne Grafik, läuft auch in Node)
- `modelle.js`: Low-Poly-Modelle aus Code; jede Ausbaustufe ist ein eigenes Bauteil am Schiff
- `meer.js`: Meer mit Dünung und Gischt, Kielwasser, Kamera, Nachbearbeitung (Glühen, Farbstimmung), Grafikstufen
- `bild.js`: 3D-Szene, Werft-Bühne, Teilchen (WebGL)
- `spiel.js`: Steuerung, Netz, Oberfläche, Ton
- `three.min.js`: benutzte Teile von [three.js](https://threejs.org) r188 (MIT)
- `peerjs.min.js`: [PeerJS](https://peerjs.com) 1.5.5 (MIT), verbindet die Browser direkt; nur die Vermittlung läuft über den öffentlichen PeerJS-Dienst. Eigener Dienst: `?peer=host:port`
