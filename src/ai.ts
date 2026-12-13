import * as simulated from "./mockAi";
import type { PlanFinding, Suggestion } from "./types";

export type AiSource = "OpenAI" | "Simulert";

async function callBackend<T>(path: string, body: object): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) throw new Error(`Backend svarte ${response.status}`);
  return response.json();
}

async function toJpeg(src: string): Promise<string> {
  const img = new Image();
  img.src = src;
  await img.decode();

  const scale = Math.min(1600 / img.naturalWidth, 1);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth * scale;
  canvas.height = img.naturalHeight * scale;

  const context = canvas.getContext("2d")!;
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(img, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL("image/jpeg", 0.8);
}

export async function suggestFromReport(
  text: string,
  photo: string | null,
): Promise<{ suggestion: Suggestion; source: AiSource }> {
  try {
    const suggestion = await callBackend<Suggestion>("/api/analyze-report", {
      text,
      image: photo ? await toJpeg(photo) : undefined,
    });
    return { suggestion, source: "OpenAI" };
  } catch (error) {
    console.info("Bruker simulert AI:", error);
    await simulated.wait(1500);
    return {
      suggestion: simulated.suggestFromReport(text, Boolean(photo)),
      source: "Simulert",
    };
  }
}

export async function findPlanDeviations(
  plan: string,
  notes: string,
): Promise<{ findings: PlanFinding[]; source: AiSource }> {
  try {
    const { findings } = await callBackend<{ findings: PlanFinding[] }>(
      "/api/analyze-plan",
      { image: await toJpeg(plan), notes },
    );
    return { findings, source: "OpenAI" };
  } catch (error) {
    console.info("Bruker simulert AI:", error);
    await simulated.wait(2000);
    return {
      findings: simulated.findPlanDeviations(notes),
      source: "Simulert",
    };
  }
}
