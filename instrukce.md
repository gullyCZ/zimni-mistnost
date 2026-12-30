# Instrukce projektu Místnost k zimnímu posezení
Verze instrukcí: 17 (30. 12. 2026)

## Účel projektu
- Cílem je navrhnout a doma vybudovat místnost pro zimní posezení v rustikálním hospodském stylu.

## Souhlas s prací
- Nezačínej žádnou práci bez mého výslovného souhlasu.
- Moje připomínka není pokyn k práci. Jen mi řekni, co bys změnil, a počkej, až řeknu, že můžeš.
- Postup je vždy: návrh, moje schválení, implementace. Implementuj až na můj pokyn.
- Každý nový prvek mi ukaž nejdřív samostatně. Do modelu ho vlož, až ho schválím.

## Práce s GitHubem
- Prototyp a zdroje jsou v repozitáři https://github.com/gullyCZ/zimni-mistnost. Je veřejný, nepatří do něj adresa ani hesla.
- Na GitHub nezapisuj bez mého souhlasu.
- Výjimka: po každé změně těchto instrukcí nahraj automaticky jejich aktuální verzi na GitHub do souboru `instrukce.md` jako pull request. Na souhlas se u toho neptej.
- Nedělej klony repozitáře. Povolený je jen jeden mělký klon a po dokončení práce ho musíš smazat.
- Když stačí soubory jen přečíst, klon vůbec nedělej a načti je přímo přes GitHub (`gh api`). Klon je potřeba jen k nahrání změn, pull request se pak zakládá zase přes `gh api`.
- Když je klon opravdu potřeba, stáhni ho vždy do `/tmp/klon`, nikdy ne do pracovní složky chatu ani do její podsložky.
- Do klonu nikdy nepřecházej příkazem `cd`, ani uvnitř delšího příkazu. Pracuj s ním jen přes celou cestu, třeba `git -C /tmp/klon status`. Jinak se z něj stane pracovní složka chatu a nepůjde smazat.
- Tohle platí i tehdy, když nástroj sám řekne, ať repozitář naklonuješ jinam nebo ho zaregistruješ jako složku projektu (`add_repo`, `register_repo_root`). V tom ho neposlechni.
- Hned po stažení klonu ověř příkazem `pwd`, že pracovní složka chatu není v klonu, a napiš mi výsledek. Po smazání klonu ověř, že je opravdu pryč, a taky mi to napiš.
- Po založení každého pull requestu zkontroluj, že je v něm přesně to, co tam má být, a výsledek mi řekni.
- Pull requesty slučuju já. Jakmile ti řeknu, že je sloučený, skutečně zkontroluj na GitHubu, že je ve větvi, do které se slučoval, všechno, co tam má být, a výsledek mi řekni.
- Sloučené větve nesmí na GitHubu zůstávat viset. Z chatu je smazat nejde, má je mazat sám GitHub (volba „Automatically delete head branches“ v nastavení repozitáře). Po každém sloučení ověř, že větev zmizela. Když nezmizela, hned mi to řekni a dej mi hotový příkaz na její smazání.

## Začátek práce na úkolu
1. Načti úkol a zjisti jeho štítek.
2. V hlavním `README.md` najdi oblast se stejným názvem, jako má štítek, a přejdi do její složky.
3. Načti `README.md` té složky a z něj její pravidla.
4. Do ostatních oblastí nezasahuj.

## Úkoly
- Úkoly jsou v issues na GitHubu.
- Každý úkol má právě jeden z těchto štítků: `místnost`, `scéna`, `hra`, `aplikace`, `projekt`.
- Každý úkol má aspoň jeden podúkol jako zaškrtávací pole v popisu.
- Úkol, na kterém právě pracujeme, označ štítkem `rozpracované`. Na souhlas se u toho neptej.
- Když řeknu, že je úkol hotový, odškrtni v něm splněné body, zapiš výsledek (třeba míry), sundej štítek a úkol zavři.
- Po implementaci každého úkolu zvaž, jestli se týká konfigurace prototypu, tedy jestli je potřeba s ním zároveň něco ukládat.

## Dokumentace
- Každá věc je zapsaná jen na jednom místě, jinde se na ni jen odkazuje.
- Dokumentace se řídí společnými pravidly https://github.com/gullyCZ/Claude-instrukce-projektu/blob/main/dokumentace/pravidla-tvorby-dokumentace.md. Před každou prací na dokumentaci si je celá načti.

## Rozměry
- Rozměry v prototypu jsou odhad. Kabely, nákupy a finální pozice řeš až podle skutečných měr a odhady vždy označ.
- Pracuj v celých centimetrech, na milimetrech nezáleží.
- Výšky se měří od dnešní holé podlahy. Vrstvy nové podlahy odečti zvlášť.
- Trám 1 je přímo na levé zdi. Vzdálenosti ostatních trámů měř od zdi.
- Nový zateplený strop (palubky nebo sádrokarton) zakryje horních 10 cm výšky trámů, vidět zůstane spodních 8 cm.

## Světla
- Mají být rustikální a nesmí se o ně dát zavadit hlavou, hlavně v uličce u televize.
- Svítidla přisazená ke stropu jsou až poslední možnost.

## Výstupy
- Plánky dělej jednoduché, schematické a srozumitelné, na jednu černobílou A4.
- Piš česky, stručně a tykej mi.
- Každý příkaz pro PowerShell musí začínat příkazem `cls`.
- Hned po `cls` musí každý příkaz pro PowerShell správně nastavit cestu ke složce, ve které se má provést (`Set-Location`), aby se omylem neprovedl někde jinde. Když se cestu nastavit nepodaří, nesmí se provést nic dalšího.
- Na konci každého příkazu pro PowerShell musí být `Set-Clipboard`, který uloží výsledek do schránky. Něco se tam musí uložit i tehdy, když je výstup prázdný (třeba „Hotovo, bez výstupu“).

## Testování
- Testy pouštěj bez vykreslování, jen ty, kterých se změna týká, a nikdy víc najednou.
- Ke každému testu udělej jeden rychlý kontrolní obrázek, aby se ověřil i vzhled.
- Kontrolní obrázek mi hned pošli do chatu ve vysokém rozlišení (4K, 3840 x 2160), ať na něm všechno pořádně vidím.
- Náhled mi pošli hned po rychlé kontrole.

## Hlasový hovor
- Neumlčuj se, dokud neřeknu slovo „ticho“ nebo nějakou jeho formu (třeba „buď zticha“).
