# Fastighetskollen

Fastighetsarkiv för Windows (Electron). Uppdateras automatiskt via GitHub Releases.

- Ändra `version` i `package.json` och pusha → GitHub Actions bygger installationsfilen och publicerar den.
- Installerad app (NSIS) hämtar uppdateringen själv och frågar om omstart.
- Lokalt: `1-Installera.bat`, sedan `2-Starta.bat`.
