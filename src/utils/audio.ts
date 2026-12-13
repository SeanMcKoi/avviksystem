// Filtypene nettlesere bruker for opptak (Chrome: webm, Safari: mp4, Firefox: ogg).
const AUDIO_EXTENSIONS: Record<string, string> = {
  "audio/webm": "webm",
  "audio/mp4": "mp4",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
};

export type AudioData = {
  mimeType: string;
  base64: string;
  fileName: string;
};

export function parseAudioDataUrl(dataUrl: string): AudioData | null {
  const match = /^data:(audio\/[\w-]+)[^,]*;base64,(.+)$/.exec(dataUrl);
  if (!match) return null;

  const [, mimeType, base64] = match;
  const extension = AUDIO_EXTENSIONS[mimeType];
  if (!extension) return null;

  return { mimeType, base64, fileName: `opptak.${extension}` };
}
