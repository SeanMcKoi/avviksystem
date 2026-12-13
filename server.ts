import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI, { toFile } from "openai";
import { CATEGORIES, SEVERITIES } from "./src/types/Deviation";
import { parseAudioDataUrl } from "./src/utils/audio";
import { cleanSuggestion } from "./src/utils/suggestion";

dotenv.config();

const app = express();
const port = 3001;

const TRANSCRIBE_MODEL = process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-transcribe";
const SUGGEST_MODEL = process.env.OPENAI_SUGGEST_MODEL || "gpt-5.4-mini";

// Uten nøkkel kjører serveren likevel, og frontenden bruker nettleserens talegjenkjenning.
const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.use(cors());
app.use(express.json({ limit: "15mb" }));

const SUGGEST_PROMPT = [
  "Du hjelper en ingeniør med å registrere et avvik.",
  "Du får en beskrivelse (ofte transkribert tale) og/eller et bilde.",
  "",
  "Svar kun med gyldig JSON i dette formatet:",
  "{",
  '  "title": "Kort navn på avviket",',
  '  "description": "Ryddig beskrivelse av hva, hvor og hvorfor",',
  `  "category": "${CATEGORIES.join(" | ")}",`,
  `  "severity": "${SEVERITIES.join(" | ")}"`,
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
  const image =
    typeof req.body?.image === "string" &&
    req.body.image.startsWith("data:image/")
      ? req.body.image
      : null;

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

    res.json(cleanSuggestion(JSON.parse(response.output_text)));
  } catch (error) {
    console.error("Forslagsfeil:", error);
    res.status(502).json({ error: "Kunne ikke lage forslag. Prøv igjen." });
  }
});

app.listen(port, () => {
  console.log(`AvvikSmart backend kjører på http://localhost:${port}`);
});
