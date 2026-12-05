# Aldgillis Finance

Een eenvoudige installeerbare webapp (PWA) voor de persoonlijke administratie van D.S.S.F.S. Aldgillis.

## Wat zit erin?
- Begroting 2026–2027 als startpunt
- Uitgaven registreren per begrotingspost
- Betaling vanaf verenigingsrekening of voorgeschoten door een lid
- Openstaande en terugbetaalde declaraties bijhouden
- Bonnetjes als afbeelding of PDF toevoegen (maximaal 5 MB per bestand)
- Dashboard met budget versus werkelijk
- JSON-back-up terugzetten en CSV-export
- Offline openen na eerste bezoek

## Belangrijk over opslag
Deze eerste versie bewaart alle gegevens lokaal in de browser van het apparaat. De gegevens synchroniseren dus NIET automatisch tussen telefoon en laptop. Maak regelmatig een JSON-back-up via het tabblad Begroting. Wis browsergegevens niet zonder eerst een back-up te maken. Bonnetjes kunnen veel opslagruimte innemen.

De app-code kan openbaar op GitHub Pages staan; je begroting, uitgaven en bonnetjes worden niet naar GitHub verstuurd. Zet nooit echte bonnetjes of financiële gegevens in de GitHub-repository.

## Gratis publiceren met GitHub Pages
1. Maak op GitHub een nieuwe repository, bijvoorbeeld `aldgillis-finance`.
2. Kies bij voorkeur **Public** (GitHub Pages is voor gratis accounts beschikbaar voor publieke repositories).
3. Upload alle bestanden en mappen uit deze map naar de hoofdmap van de repository.
4. Open in GitHub: **Settings → Pages**.
5. Bij **Build and deployment** kies je **Deploy from a branch**.
6. Kies branch **main** en folder **/(root)** en klik **Save**.
7. Wacht tot GitHub Pages een URL toont, bijvoorbeeld `https://jouwgebruikersnaam.github.io/aldgillis-finance/`.
8. Open die URL op je Android-telefoon in Chrome.
9. Kies Chrome-menu **⋮ → App installeren** of **Toevoegen aan startscherm**.

## Lokaal testen
Open `index.html` in een browser om de interface te bekijken. Voor PWA-installatie en offline functionaliteit moet de app via HTTPS (bijvoorbeeld GitHub Pages) of een lokale ontwikkelserver worden geopend.

## Begrotingsbasis
De startbegroting is overgenomen uit de eerder aangeleverde begroting 2026–2027. Enkele niet ingevulde posten zijn niet als €0-regel opgenomen. Controleer bedragen en categorie-indeling voordat je de administratie echt gebruikt.
