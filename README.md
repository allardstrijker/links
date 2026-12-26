# Links

Een openbare, doorzoekbare webcollectie voor Allard Strijker. De website draait op GitHub Pages. Nieuwe links en wijzigingen worden centraal opgeslagen in `data/links.json`; geïmporteerde Diigo records zijn verdeeld over statische bronbestanden.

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

De website haalt de nieuwste data direct bij de GitHub API op en valt terug op de gepubliceerde Pages versie als de API niet bereikbaar is. De GitHub API heeft een verzoeklimiet voor niet ingelogde bezoekers. Bij 900 KB blokkeert de applicatie verdere groei van het wijzigingsbestand om de Contents API limiet te vermijden. Het geïmporteerde archief is verdeeld over meerdere bestanden.

De extensie is niet gepubliceerd in de Chrome Web Store en wordt lokaal geïnstalleerd.

## Diigo migratie (26 december 2026)

De Chrome HTML export bevat 5.517 records. De bron bevat URL, titel, tags, omschrijving, twee tijdstempels en zichtbaarheid. De openbare collectie bevat 4.719 records; 786 oorspronkelijk privé en 12 records met een URL of tekst die mogelijk een toegangscode bevat, zijn buiten GitHub gehouden in een afgeschermd JSON bestand. Het oorspronkelijke ZIP bestand is bewaard bij de gebruiker. De geëxporteerde tags en tijdstempels zijn overgenomen, inclusief records met dezelfde URL. Er waren geen afzonderlijke velden voor highlights, leesstatus of bijlagen in deze HTML export.

De site gebruikt een kleine catalogus voor sorteren, tags en jaren. Alleen de detailbestanden voor de zichtbare pagina worden geladen; de volledige tekstzoekindex wordt pas bij zoeken geladen. Er wordt per pagina een beperkt aantal kaarten getoond. Export laadt de volledige openbare collectie alleen op verzoek.

De geïmporteerde openbare gegevens staan in `data/imports/`. Nieuwe links en wijzigingen staan in `data/links.json`. Een verwijderde import wordt verborgen in de weergave; de oorspronkelijke bron en Git geschiedenis blijven staan. De nieuwe extensie controleert de geïmporteerde URL index op duplicaten. Herlaad een eerder geïnstalleerde extensie met de vernieuwde bestanden.

Open het afgeschermde JSON bestand via de website om de lokale collectie te raadplegen; het wordt uitsluitend in het geheugen van dat tabblad geladen, niet opgeslagen of geüpload. Sluit het tabblad of vernieuw de pagina om de lokale collectie te wissen uit de weergave.

De vormgeving en navigatie gebruiken het gedeelde kleurenschema en de kolommen van DGAI2026 en Onderwijsnieuws, inclusief de bestaande Nieuws bannerillustratie.

## Tags en websitecontrole

Op 26 december 2026 zijn de openbare records gecontroleerd op ontbrekende omschrijvingen en tags. Spelling, hoofdletters en duidelijke tagvarianten zijn gestandaardiseerd, bijvoorbeeld AI, Digitale geletterdheid, Digital literacy, Computational thinking, Learning analytics en E-learning. Nederlandse en Engelse termen blijven afzonderlijk. De oorspronkelijke Diigo tags zijn behouden in diigo.tagsRaw en de historie van GitHub. Nieuwe links worden ook bij het opslaan met de website en Chrome extensie genormaliseerd.

De websitecontrole vult alleen ontbrekende omschrijvingen aan met korte bronbeschrijvingen of brongebaseerde samenvattingen. Bij onbereikbare of gewijzigde websites blijft de omschrijving leeg. De herkomst en controlestatus staan bij Gegevens. Gebruik Zonder omschrijving om deze records makkelijk terug te vinden. Afgeschermde links worden niet opgevraagd of gewijzigd.
