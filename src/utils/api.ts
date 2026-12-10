import type { Suggestion } from "./suggestion";

const NO_CONTACT = "Fikk ikke kontakt med serveren.";

async function postJson<T>(path: string, body: unknown): Promise<T> {
  let response: Response;

  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(NO_CONTACT);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error ?? NO_CONTACT);
  }

  return data as T;
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Kunne ikke lese opptaket."));
    reader.readAsDataURL(blob);
  });
}

export async function fetchAiStatus(): Promise<boolean> {
  try {
    const response = await fetch("/api/status");
    if (!response.ok) return false;

    const data = await response.json();
    return data?.ai === true;
  } catch {
    return false;
  }
}

export async function transcribeAudio(audio: Blob): Promise<string> {
  const dataUrl = await readAsDataUrl(audio);
  const { text } = await postJson<{ text: string }>("/api/transcribe", {
    audio: dataUrl,
  });

  return text;
}

export function suggestDeviation(input: {
  text?: string;
  image?: string | null;
}): Promise<Suggestion> {
  return postJson<Suggestion>("/api/suggest", input);
}
