# Hotel Housekeeping MVP – Lokaler Test (Handy & Laptop)

## Voraussetzungen
- Node.js (Version 18 oder neuer) installiert auf dem Laptop.

## Starten in 3 Schritten

1. Terminal in diesem Ordner öffnen und Abhängigkeiten installieren:
   ```bash
   npm install
   ```

2. Server starten (lauscht automatisch auf allen Netzwerk-Schnittstellen im WLAN):
   ```bash
   npm run dev
   ```

3. Geräte verbinden (beide im selben WLAN):
   - **Auf dem Laptop (Empfänger / Zimmerservice):**
     Öffne im Browser: `http://localhost:3000/staff`
   - **Auf dem Handy (Eingabe / Hotelgast):**
     Ermittle die lokale IPv4-Adresse deines Laptops (unter Windows im Terminal `ipconfig` eingeben, z. B. `192.168.178.25`) und öffne auf dem Handy:
     `http://192.168.178.25:3000/guest?room=204`
     *(Du kannst `204` durch jede beliebige Zimmernummer wie `201`, `205` oder `210` ersetzen.)*

## Hinweis zur Windows-Firewall
Falls das Handy die Seite nicht laden kann, blockiert die Windows-Firewall eventuell Port `3000`. Erlaube Node.js im privaten Netzwerk oder gib TCP-Port `3000` kurzzeitig frei.
