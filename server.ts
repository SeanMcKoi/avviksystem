import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI, { toFile } from "openai";
import { CATEGORIES, SEVERITIES } from "./src/data";
import {
  CATEGORIES as AVVIKSMART_CATEGORIES,
  SEVERITIES as AVVIKSMART_SEVERITIES,
} from "./src/types/Deviation";
import { parseAudioDataUrl } from "./src/utils/audio";
import { cleanSuggestion as cleanAvvikSmartSuggestion } from "./src/utils/suggestion";

dotenv.config();

const app = express();
const port = 3001;

const TRANSCRIBE_MODEL = process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-transcribe";
const SUGGEST_MODEL = process.env.OPENAI_SUGGEST_MODEL || "gpt-5.4-mini";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.use(cors());
app.use(express.json({ limit: "15mb" }));

async function askOpenAi(client: OpenAI, prompt: string, image?: string) {
  const content: OpenAI.Responses.ResponseInputContent[] = [
    { type: "input_text", text: prompt },
  ];

  if (image) {
    content.push({ type: "input_image", image_url: image, detail: "high" });
  }

  const response = await client.responses.create({
    model: "gpt-4.1-mini",
    input: [{ role: "user", content }],
    text: { format: { type: "json_object" } },
  });

  return JSON.parse(response.output_text);
}

function cleanSuggestion(raw: Record<string, unknown>) {
  return {
    title: String(raw.title ?? "Avvik"),
    description: String(raw.description ?? ""),
    category: CATEGORIES.includes(String(raw.category))
      ? String(raw.category)
      : "Sikkerhet – bygg",
    severity: SEVERITIES.find((s) => s === raw.severity) ?? "Medium",
  };
}

function isImage(image: unknown) {
  return typeof image === "string" && image.startsWith("data:image/");
}

app.post("/api/analyze-report", async (req, res) => {
  if (!openai) {
    res.status(503).json({ error: "OPENAI_API_KEY mangler." });
    return;
  }

  try {
    const { text, image } = req.body;

    const prompt = [
      "Du hjelper en anleggsarbeider å registrere et avvik på en byggeplass.",
      `Beskrivelse fra arbeideren: "${text || "(ingen)"}"`,
      image ? "Et bilde av avviket er vedlagt." : "Det er ikke vedlagt bilde.",
      "",
      "Svar kun med JSON i dette formatet:",
      "{",
      '  "title": "Kort navn på avviket, maks 6 ord",',
      '  "description": "Én til to setninger om hva som er feil",',
      `  "category": "Én av: ${CATEGORIES.join(", ")}",`,
      `  "severity": "Én av: ${SEVERITIES.join(", ")}"`,
      "}",
      "",
      "Ikke finn på skader som ikke kan sees i bildet eller står i beskrivelsen.",
      "Vurder alvorlighetsgrad forsiktig. Kritisk brukes bare ved fare for liv og helse.",
    ].join("\n");

    const result = await askOpenAi(
      openai,
      prompt,
      isImage(image) ? image : undefined,
    );

    res.json(cleanSuggestion(result));
  } catch (error) {
    console.error("Analysefeil:", error);
    res.status(500).json({ error: "Kunne ikke analysere avviket." });
  }
});

app.post("/api/analyze-plan", async (req, res) => {
  if (!openai) {
    res.status(503).json({ error: "OPENAI_API_KEY mangler." });
    return;
  }

  try {
    const { image, notes } = req.body;

    if (!isImage(image)) {
      res.status(400).json({ error: "Plantegningen mangler." });
      return;
    }

    const prompt = [
      "Du er en erfaren rådgivende byggingeniør i Norge.",
      "Gå gjennom plantegningen og finn mulige prosjekteringsfeil før bygget settes opp.",
      "Se særlig etter brudd på TEK17 (rømning, brann, våtrom, tilgjengelighet)",
      "og kollisjoner mellom fag (ARK, RIB, RIV, RIE).",
      `Notater fra ingeniøren: "${notes || "(ingen)"}"`,
      "",
      "Svar kun med JSON i dette formatet, med 2 til 6 funn:",
      "{",
      '  "findings": [',
      "    {",
      '      "title": "Kort navn på avviket",',
      '      "description": "Hva som er feil, gjerne med TEK17-paragraf",',
      '      "location": "Akse og/eller romnummer fra tegningen",',
      `      "category": "Én av: ${CATEGORIES.join(", ")}",`,
      `      "severity": "Én av: ${SEVERITIES.join(", ")}",`,
      '      "x": "Posisjon fra venstre kant i prosent (0-100)",',
      '      "y": "Posisjon fra toppen i prosent (0-100)"',
      "    }",
      "  ]",
      "}",
      "",
      "Bare ta med funn du faktisk kan se på tegningen.",
    ].join("\n");

    const result = await askOpenAi(openai, prompt, image);
    const findings = (result.findings ?? []).map(
      (f: Record<string, unknown>, i: number) => ({
        ...cleanSuggestion(f),
        id: `ai-${i}`,
        location: String(f.location ?? ""),
        pin: { x: Number(f.x) || 50, y: Number(f.y) || 50 },
      }),
    );

    res.json({ findings });
  } catch (error) {
    console.error("Analysefeil:", error);
    res.status(500).json({ error: "Kunne ikke analysere plantegningen." });
  }
});

// Endepunktene under brukes av AvvikSmart.

const SUGGEST_PROMPT = [
  "Du hjelper en ingeniør med å registrere et avvik.",
  "Du får en beskrivelse (ofte transkribert tale) og/eller et bilde.",
  "",
  "Svar kun med gyldig JSON i dette formatet:",
  "{",
  '  "title": "Kort navn på avviket",',
  '  "description": "Ryddig beskrivelse av hva, hvor og hvorfor",',
  `  "category": "${AVVIKSMART_CATEGORIES.join(" | ")}",`,
  `  "severity": "${AVVIKSMART_SEVERITIES.join(" | ")}"`,
  "}",
  "",
  "Skriv på norsk bokmål.",
  "Ikke finn på detaljer som ikke står i teksten eller kan sees i bildet.",
  "Vurder alvorlighetsgrad forsiktig.",
].join("\n");

app.get("/api/status", (_req, res) => {
  res.json({ ai: openai !== null });
});

app.post("/api/transcribe", async (req, res) => {
  if (!openai) {
    res.status(503).json({ error: "OPENAI_API_KEY mangler." });
    return;
  }

  const audio =
    typeof req.body?.audio === "string"
      ? parseAudioDataUrl(req.body.audio)
      : null;

  if (!audio) {
    res.status(400).json({ error: "Ugyldig lydopptak." });
    return;
  }

  try {
    const file = await toFile(
      Buffer.from(audio.base64, "base64"),
      audio.fileName,
      { type: audio.mimeType },
    );

    const transcription = await openai.audio.transcriptions.create({
      model: TRANSCRIBE_MODEL,
      file,
      language: "no",
    });

    res.json({ text: transcription.text.trim() });
  } catch (error) {
    console.error("Transkriberingsfeil:", error);
    res.status(502).json({ error: "Kunne ikke transkribere opptaket." });
  }
});

app.post("/api/suggest", async (req, res) => {
  if (!openai) {
    res.status(503).json({ error: "OPENAI_API_KEY mangler." });
    return;
  }

  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const image = isImage(req.body?.image) ? req.body.image : null;

  if (!text && !image) {
    res.status(400).json({ error: "Legg inn tekst eller et bilde først." });
    return;
  }

  const content: OpenAI.Responses.ResponseInputContent[] = [
    { type: "input_text", text: SUGGEST_PROMPT },
  ];

  if (text) {
    content.push({ type: "input_text", text: `Beskrivelse:\n${text}` });
  }

  if (image) {
    content.push({ type: "input_image", image_url: image, detail: "high" });
  }

  try {
    const response = await openai.responses.create({
      model: SUGGEST_MODEL,
      input: [{ role: "user", content }],
      text: { format: { type: "json_object" } },
    });

    res.json(cleanAvvikSmartSuggestion(JSON.parse(response.output_text)));
  } catch (error) {
    console.error("Forslagsfeil:", error);
    res.status(502).json({ error: "Kunne ikke lage forslag. Prøv igjen." });
  }
});

app.listen(port, () => {
  console.log(`Turnip Avvik backend kjører på http://localhost:${port}`);
  if (!openai) {
    console.log("OPENAI_API_KEY mangler. Frontenden bruker simulert AI.");
  }
});
