# Turnip Avvik - demo

Klikkbar demo av avviksregistrering for Turnip AS, laget av Team Tellur i PRO203 Smidig prosjekt (Høyskolen Kristiania, høst 2026).

Demoen viser hele flyten. AI-analysen bruker **OpenAI** hvis backenden kjører med en API-nøkkel, og ellers **simulert AI**, så demoen alltid fungerer. Svaret er merket med «OpenAI» eller «Simulert AI».

## Kjør demoen

Krever [Node.js](https://nodejs.org) 20 eller nyere.

```bash
npm install
npm run dev
```

Åpne adressen som vises (vanligvis http://localhost:5173). Uten mer oppsett brukes simulert AI, og du trenger verken internett, API-nøkkel eller mikrofon.

### Med ekte AI (valgfritt)

1. Kopier `.env.example` til `.env` og legg inn en OpenAI-nøkkel. `.env` er i `.gitignore` og skal aldri pushes.
2. Start backenden i en egen terminal:

   ```bash
   npm run server
   ```

Frontenden sender kall til `/api`, og Vite videresender dem til backenden på port 3001. Svarer ikke backenden, eller kallet feiler, brukes simulert AI automatisk.

Mobilvisningen kan testes ved å gjøre nettleservinduet smalt, eller med enhetsvisningen i utviklerverktøyene (F12).

## Hva demoen viser

Etter innlogging velger brukeren mellom to innganger:

| Inngang | Hvem | Flyt |
| --- | --- | --- |
| **Avvik på byggeplassen** (mobil) | Anleggsarbeidere og ingeniører i felt | Snakk inn hva som har skjedd → ta bilde (valgfritt) → AI fyller ut tittel, type og alvorlighetsgrad → sjekk og send inn |
| **Sjekk tegninger** (PC) | Byggingeniører på kontoret | Last opp plantegning → skriv eller snakk inn notater → AI markerer mulige avvik på tegningen med akse og TEK17-krav → velg hvilke som skal sendes inn |

Under **Mine avvik** følger brukeren status (mottatt, under behandling, lukket) og svarer på spørsmål i en tråd per avvik.

**AvvikSmart** er appen for administrasjon av avvik. Den har dashbord, avviksoversikt, redigering og kommentarer. AvvikSmart lagrer avvikene i nettleseren (localStorage). Tale blir transkribert av OpenAI når backenden har en nøkkel, ellers av nettleseren.

Tester: `npm test`

Designvalgene bygger på funnene fra brukertestene:

- Tale og bilde er valgfritt. Det holder med enten beskrivelse eller bilde (4 av 7 trodde begge var påkrevd).
- Transkripsjonen vises live i en egen boks, så brukeren ser at opptaket blir til tekst (3 av 7 skjønte det ikke).
- Prosjekt, dato og tid fylles ut automatisk, men kan endres, og endringen merkes.
- Det står hvem som ser avviket.
- Tydelig bekreftelse med avviksnummer etter innsending.
- Farger fra Turnips logo, med kontrast som oppfyller WCAG AA.

## Ekte og simulert AI, og hvordan en full løsning ville sett ut

| Funksjon | I demoen | I en full løsning |
| --- | --- | --- |
| **Taleopptak** | Knappen skriver en ferdig tekst ord for ord (`src/components/SpeechInput.tsx`). | Lyden strømmes til en tale-til-tekst-tjeneste som støtter norsk og fagord, for eksempel OpenAI Whisper eller Azure Speech. Web Speech API i Chrome er et gratis alternativ for en enkel versjon, men virker ikke i alle nettlesere og sender lyd til Google. |
| **Bildegjenkjenning** | Med backend: bilde og beskrivelse sendes til OpenAI (`gpt-4.1-mini`), som svarer med JSON. Svaret tvinges inn i våre avvikstyper og alvorlighetsgrader (`server.ts`). Uten backend: forslaget velges ut fra nøkkelord (`src/mockAi.ts`). | Samme oppbygning, men avvikstypene hentes fra Turnips egen liste, og modellen får eksempler fra tidligere avvik i samme firma. |
| **Sjekk av plantegning** | Med backend: tegningen og notatene sendes til OpenAI, som svarer med funn, akse, rom og posisjon på tegningen. Uten backend: faste funn som passer demo-tegningen (`public/demo-plantegning.svg`). | PDF eller IFC gjøres om til bilder og sendes til modellen sammen med relevante TEK17-krav og tidligere avvik fra Turnips erfaringsbank (RAG, søk i PostgreSQL med pgvector). Plasseringen fra en språkmodell er omtrentlig, så en ingeniør godkjenner alltid før noe sendes inn. |
| **Lagring** | Alt ligger i minnet og nullstilles når siden lastes på nytt. | Turnip bruker TypeScript, Next.js og PostgreSQL. Avvik lagres i databasen med radnivåsikkerhet (row-level security), så data aldri deles mellom kunder. |
| **Innlogging** | Ingen. Brukeren er «Kari Nordmann». | Innlogging med bedriftskonto (SSO, for eksempel Microsoft Entra ID). Prosjektene brukeren er tildelt hentes automatisk. |

AI-kallene går via backenden, aldri direkte fra nettleseren, så API-nøkkelen ikke lekker. Bilder kan vise personer, så en ekte løsning må ha databehandleravtale, lagring i EU/EØS og gjerne automatisk sladding av ansikter. Med tanke på sikkerhet ville jeg også gjort dette i ett sandboxed kjøremiljø, som f.eks. Vercel. På den måten kan man logge input og outputs, sørge for at inferensen skjer i EU/EØS, og sikre at ingen data blir lagret.

Den simulerte AI-en er med fordi ekte API-er krever betalte nøkler og nett. Med den kan demoen alltid kjøres og testes med brukere, også uten nøkkel eller backend.

## Kodestruktur

```
server.ts              Backend (Express) som kaller OpenAI
src/
  ai.ts                Prøver backenden, faller tilbake til simulert AI
  App.tsx              Navigasjon og felles tilstand (listen med avvik)
  types.ts             Typene for avvik, status og alvorlighetsgrad
  data.ts              Prosjekter, avvikstyper, demotekster og startdata
  mockAi.ts            Den simulerte AI-en
  pages/
    Home.tsx           Valg mellom byggeplass og tegninger
    SiteReport.tsx     Mobilflyten fra byggeplassen
    PlanReview.tsx     Kontorflyten med plantegning
    MyDeviations.tsx   Status og spørsmål på innsendte avvik
  components/          Gjenbrukbare deler (taleopptak, plantegning, skjema m.m.)
public/
  demo-plantegning.svg Plantegning brukt i demoen
  demo-byggeplass.svg  Bilde brukt i demoen
```

Teknologi: React 19, TypeScript, Vite og Tailwind CSS i frontenden, Express og OpenAI i backenden.
