# Links

Een openbare, doorzoekbare webcollectie voor Allard Strijker. De website draait op GitHub Pages. De links worden centraal opgeslagen in `data/links.json`.

## Website

https://allardstrijker.github.io/links/

Zoek in titels, URL's, notities en tags. Filter op tags, sorteer op datum of titel, voeg links toe, bewerk en verwijder ze of exporteer de verzameling als JSON.

## Chrome extensie

1. Download [chrome-extensie.zip](https://github.com/allardstrijker/links/raw/refs/heads/main/chrome-extensie.zip) en pak het bestand uit.
2. Open `chrome://extensions` in Chrome.
3. Schakel ontwikkelaarsmodus in en kies **Uitgepakte extensie laden**.
4. Selecteer de uitgepakte map met `manifest.json`.
5. Klik op de extensie. Open GitHub instellingen, configureer je token en bewaar vervolgens de geopende website.

Maak een [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new). Selecteer als resource owner allardstrijker, alleen repository links en onder Repository permissions **Contents: Read and write**. Kies een passende einddatum. Geef geen andere rechten. Een token dat alleen voor openbare repositories leesrechten heeft, kan de links niet aanpassen. Het token wordt lokaal in de Chrome extensie opgeslagen. De website houdt een ingevoerd token uitsluitend in het geheugen van het geopende tabblad.

## Link delen

Vul het invoerformulier meteen via een URL in:

`https://allardstrijker.github.io/links/?url=https%3A%2F%2Fwww.saxion.nl%2F&title=Saxion&tags=onderwijs`

Optionele parameters: title, tags (gescheiden door komma's), description. Je kunt ook de bookmarklet op de website naar je bladwijzerbalk slepen. De link wordt pas opgeslagen na expliciet klikken op Opslaan op GitHub en met een geldig token.

De GitHub Pages website heeft geen server die onbeveiligde POST verzoeken accepteert. De website en extensie schrijven met de GitHub Contents API, met het actuele bestand SHA om gelijktijdige wijzigingen te beschermen. GitHub bewaart een versiegeschiedenis.

## Belangrijk

Alle links, titels, tags en notities zijn openbaar, inclusief de geschiedenis. Bewaar geen vertrouwelijke adressen, sessiecodes of persoonsgegevens. Veel gangbare geheime URL parameters worden tegengehouden, maar dat is geen volledige controle. Verwijderen uit de lijst verwijdert eerdere commits niet. Deel je token nooit via een URL, chat of commit. Trek een gelekt token onmiddellijk in.

De website haalt de nieuwste data direct bij de GitHub API op en valt terug op de gepubliceerde Pages versie als de API niet bereikbaar is. De GitHub API heeft een verzoeklimiet voor niet ingelogde bezoekers. De JSON opslag is geschikt voor een persoonlijke verzameling; bij 900 KB blokkeert de applicatie verdere groei om de Contents API limiet te vermijden.

De extensie is niet gepubliceerd in de Chrome Web Store en wordt lokaal geïnstalleerd.
