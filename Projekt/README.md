# JidloPlan

JidloPlan je webová PWA aplikace v JavaScriptu pro vyhledávání receptů, tvorbu týdenního jídelníčku a automatické sestavení nákupního seznamu. Projekt používá veřejné REST API TheMealDB a lokální ukládání přes `localStorage`.

## Účel aplikace

Aplikace řeší běžnou situaci: uživatel chce najít inspiraci na jídlo, uložit si zajímavé recepty, rozvrhnout je do týdne a rychle zjistit, co má nakoupit. Díky PWA může aplikace fungovat jako instalovatelná webová aplikace a základní soubory jsou dostupné i offline.

## Funkce

- vyhledávání receptů podle názvu,
- filtrování podle kategorií,
- načtení náhodného receptu,
- detail receptu včetně ingrediencí a postupu,
- ukládání oblíbených receptů do `localStorage`,
- týdenní plán jídel pro snídani, oběd a večeři,
- automatický nákupní seznam z naplánovaných receptů,
- ruční přidání vlastních položek do nákupního seznamu,
- označení položek jako nakoupených,
- PWA manifest a service worker.

## Použité API endpointy

Základní URL API: `https://www.themealdb.com/api/json/v1/1`

| Endpoint | Účel |
| --- | --- |
| `/search.php?s={query}` | Vyhledání receptů podle textu |
| `/categories.php` | Načtení seznamu kategorií |
| `/filter.php?c={category}` | Načtení receptů v kategorii |
| `/lookup.php?i={id}` | Načtení detailu konkrétního receptu |
| `/random.php` | Načtení náhodného receptu |

## Lokální ukládání

Aplikace ukládá data do prohlížeče pomocí `localStorage`.

| Klíč | Obsah |
| --- | --- |
| `jidlplan:favorites` | Oblíbené recepty |
| `jidlplan:weekly-plan` | Týdenní plán jídel |
| `jidlplan:custom-shopping` | Ručně přidané položky nákupního seznamu |
| `jidlplan:checked-shopping` | Stav zaškrtnutých položek |

## Struktura projektu

| Soubor | Popis |
| --- | --- |
| `index.html` | HTML struktura aplikace |
| `styles.css` | Responzivní vzhled aplikace |
| `app.js` | JavaScript logika, práce s API a localStorage |
| `manifest.json` | PWA manifest |
| `sw.js` | Service worker pro cache základních souborů |
| `assets/icon.svg` | Ikona aplikace |
| `zadani.md` | Schválené zadání projektu |

## Princip fungování

Po spuštění aplikace se načtou kategorie z TheMealDB a výchozí seznam receptů. Uživatel může vyhledávat recepty, zobrazit detail receptu a přidat ho mezi oblíbené nebo do týdenního plánu. Při přidání receptu do plánu se z jeho ingrediencí automaticky vytvoří nákupní seznam. Oblíbené recepty, plán i nákupní seznam se průběžně ukládají do `localStorage`.

## Use-case diagram

```mermaid
flowchart LR
  U["Uživatel"] --> A["Vyhledá recept"]
  U --> B["Zobrazí detail receptu"]
  U --> C["Uloží recept do oblíbených"]
  U --> D["Naplánuje recept do týdne"]
  D --> E["Aplikace vytvoří nákupní seznam"]
  U --> F["Přidá vlastní položku"]
  U --> G["Označí položku jako nakoupenou"]
  A --> API["TheMealDB REST API"]
  B --> API
  C --> LS["localStorage"]
  D --> LS
  F --> LS
  G --> LS
```

## Možná rozšíření

- kalorický přehled týdenního plánu,
- sdílení receptů nebo jídelníčku,
- vlastní databáze receptů,
- export nákupního seznamu,
- přepočet ingrediencí podle počtu porcí.
