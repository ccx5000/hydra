# Build-Guide

Anleitung zum Selbstbauen von Hydra — Standard-Build und Build mit
Self-Hosted-Backend ([entitybtw/hydra-selfhosted](https://github.com/entitybtw/hydra-selfhosted)).

## Voraussetzungen

Alle Plattformen:

- **Node.js LTS** (empfohlen) + **Yarn 1.x** (`npm i -g yarn` oder `corepack enable`)
- **Git**
- **Rust-Toolchain** (für das native Addon `hydra-native`; wird beim `yarn install` automatisch gebaut)
- **C++-Toolchain**:
  - Windows: Visual Studio C++ Build Tools
  - Linux: GCC/Clang (bei CachyOS/Arch z. B. `sudo pacman -S base-devel`)

Plattform-Zusatz (nur für bestimmte Build-Ziele):

| Ziel | Notwendig |
|---|---|
| Windows-Installer (`build:win`) | NSIS wird von electron-builder automatisch geladen |
| Linux: RPM-Paket | `sudo pacman -S rpm-tools` (CachyOS/Arch) bzw. `sudo apt-get install rpm` (Debian/Ubuntu) |
| Linux: Epic-Prerequisite-Runner | `rustup target add x86_64-pc-windows-gnu` **und** `sudo pacman -S mingw-w64-gcc` |

## 1. Repository klonen

```bash
git clone https://github.com/ccx5000/hydra.git
cd hydra
```

## 2. `.env` anlegen

Die `.env` wird **zur Build-Zeit eingebrannt** — nach dem Build ist die
Konfiguration fest. Im Repo liegt eine Vorlage: `.env.example`.

### Standard-Build (offizielle Hydra-Cloud)

```env
MAIN_VITE_API_URL=https://hydra-api-us-east-1.losbroxas.org
MAIN_VITE_AUTH_URL=https://auth.hydralauncher.gg
```

### Self-Hosted-Build

```env
MAIN_VITE_API_URL=http://dein-server:3000
MAIN_VITE_SELFHOSTED=1
```

Optionale Zusatzvariable im Self-Hosted-Modus:

| Variable | Bedeutung |
|---|---|
| `MAIN_VITE_API_URL` | URL deines `hydra-selfhosted`-Servers (ohne Slash am Ende) |
| `MAIN_VITE_SELFHOSTED` | `1` = Anmelde-Dialog, Catalogue-Proxy und Steam-Routing aktiv |
| `MAIN_VITE_OFFICIAL_API_URL` | Abweichende offizielle Hydra-API für Catalogue-Daten (Standard: `https://hydra-api-us-east-1.losbroxas.org`) |

Im Self-Hosted-Modus gilt:

- **Login, Library, Cloud-Saves, Achievements** → dein Server (`MAIN_VITE_API_URL`)
- **Catalogue** (Featured, Suche, Tags, Genres, Similar) → offizielle Hydra-API,
  da der Self-Hosted-Server diese Endpunkte nicht implementiert
- **Steam verbinden** → öffnet das Web-Dashboard deines Servers
  (`/web/dashboard`), dort SteamID64 + Steam Web API Key eintragen

Ohne `MAIN_VITE_SELFHOSTED=1` verhält sich der Build exakt wie das Original.

## 3. Abhängigkeiten installieren

```bash
yarn install
```

Der `postinstall`-Schritt baut das native Rust-Addon (`hydra-native`).
Auf Windows x64 und Linux x64 kommt die libtorrent-Bridge vorkompiliert;
andere Plattformen bauen sie aus dem Quellcode (`HYDRA_TORRENT_BRIDGE_FROM_SOURCE=1` erzwingt das immer).

## 4. Bauen

```bash
yarn build:linux   # Linux: AppImage, deb, rpm, snap
yarn build:win     # Windows: Installer
yarn build:mac     # macOS (inoffiziell, nicht getestet)
```

Fertige Artefakte liegen in `dist/`:

- `dist/hydralauncher-<version>.AppImage`
- `dist/hydralauncher_<version>_amd64.deb`
- `dist/hydralauncher-<version>.x86_64.rpm`
- `dist/hydralauncher_<version>_amd64.snap`
- `dist/linux-unpacked/` — entpackte App, direkt startbar: `./dist/linux-unpacked/hydra`

Nur ein bestimmtes Ziel bauen:

```bash
npx electron-builder --linux AppImage
npx electron-builder --linux deb
```

## 5. Erste Anmeldung (Self-Hosted)

1. Launcher starten → **Anmelden**
2. Es öffnet sich ein lokales Formular (keine Hydra-Website):
   - **Server-URL** — wird aus der `.env` vorausgefüllt, kann hier auch geändert
     werden (wird lokal gespeichert)
   - **Benutzername + Passwort** → *Konto erstellen* (erstes Mal) oder *Anmelden*
3. Danach synchronisiert der Launcher Library, Spielzeit, Cloud-Saves und
   Achievements mit deinem Server.

Der Server selbst wird mit Docker betrieben — siehe das
[hydra-selfhosted README](https://github.com/entitybtw/hydra-selfhosted#quick-start).

## 6. Entwicklung

```bash
yarn dev
```

Lädt die `.env` ebenfalls — gut, um die Server-Verbindung zu testen, bevor
man einen Installer baut. Mit `MAIN_VITE_USER_DATA_PATH` kann man eine
isolierte Test-Umgebung (eigenes userData-Verzeichnis) nutzen.

## Troubleshooting

**`error[E0463]: can't find crate for core — the x86_64-pc-windows-gnu target may not be installed`**
Rust-Target und MinGW-Linker installieren (Linux):

```bash
rustup target add x86_64-pc-windows-gnu
sudo pacman -S mingw-w64-gcc
```

**`to build rpm, executable rpmbuild is required`**
Entweder `sudo pacman -S rpm-tools` nachinstallieren oder RPM ignorieren —
AppImage/deb/snap sind davon unabhängig und bereits fertig in `dist/`.

**`Some chunks are larger than 500 kB after minification`**
Nur eine Warnung, kein Fehler. Der Build ist trotzdem vollständig.

**Anmeldung öffnet die Hydra-Website statt des lokalen Formulars**
Es wurde ohne `MAIN_VITE_SELFHOSTED=1` (oder vom falschen Branch) gebaut.
`.env` prüfen und neu bauen — die Variable wird zur Build-Zeit eingebrannt.

**Server-URL nachträglich ändern**
Geht ohne Neu-Bau direkt im Login-Fenster. Die URL wird lokal gespeichert und
bei jedem Start wiederverwendet.
