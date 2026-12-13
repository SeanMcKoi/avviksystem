import { useEffect, useRef, useState } from "react";
import { fetchAiStatus, transcribeAudio } from "../utils/api";
import { chooseSpeechMode, type SpeechMode } from "../utils/speechMode";

// Holder lydfilen godt under serverens grense på 15 MB.
const MAX_RECORDING_MS = 120_000;

const MESSAGES = {
  noMicrophone: "Appen fikk ikke tilgang til mikrofonen.",
  noSpeech: "Fant ingen tale i opptaket. Prøv igjen.",
  failed: "Opptaket mislyktes. Prøv igjen, eller skriv inn teksten.",
};

// Nettleserens SpeechRecognition finnes ikke i TypeScript sine DOM-typer.
type BrowserRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type RecognitionConstructor = new () => BrowserRecognition;

function getRecognitionConstructor(): RecognitionConstructor | null {
  const speechWindow = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };

  return (
    speechWindow.SpeechRecognition ??
    speechWindow.webkitSpeechRecognition ??
    null
  );
}

type Options = {
  onText: (text: string) => void;
  onError: (message: string) => void;
};

export function useSpeechToText(options: Options) {
  const [mode, setMode] = useState<SpeechMode | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);

  const optionsRef = useRef(options);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<BrowserRecognition | null>(null);
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    mountedRef.current = true;

    fetchAiStatus().then((aiAvailable) => {
      if (!mountedRef.current) return;

      setMode(
        chooseSpeechMode({
          aiAvailable,
          hasMediaRecorder:
            typeof MediaRecorder !== "undefined" &&
            Boolean(navigator.mediaDevices?.getUserMedia),
          hasSpeechRecognition: getRecognitionConstructor() !== null,
        }),
      );
    });

    return () => {
      mountedRef.current = false;
      clearTimer();
      recognitionRef.current?.abort();

      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") recorder.stop();
    };
  }, []);

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function startTimer() {
    clearTimer();
    timerRef.current = window.setTimeout(stop, MAX_RECORDING_MS);
  }

  async function sendRecording(audio: Blob) {
    if (audio.size === 0) {
      optionsRef.current.onError(MESSAGES.noSpeech);
      return;
    }

    setTranscribing(true);

    try {
      const text = await transcribeAudio(audio);
      if (!mountedRef.current) return;

      if (text) {
        optionsRef.current.onText(text);
      } else {
        optionsRef.current.onError(MESSAGES.noSpeech);
      }
    } catch (error) {
      if (mountedRef.current) {
        optionsRef.current.onError(
          error instanceof Error ? error.message : MESSAGES.failed,
        );
      }
    } finally {
      if (mountedRef.current) setTranscribing(false);
    }
  }

  async function startOpenAiRecording() {
    let stream: MediaStream;

    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      const denied =
        error instanceof DOMException && error.name === "NotAllowedError";
      optionsRef.current.onError(
        denied ? MESSAGES.noMicrophone : MESSAGES.failed,
      );
      return;
    }

    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];

    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      recorderRef.current = null;
      clearTimer();

      if (!mountedRef.current) return;

      setRecording(false);
      sendRecording(new Blob(chunks, { type: recorder.mimeType }));
    };

    recorderRef.current = recorder;
    recorder.start();
    setRecording(true);
    startTimer();
  }

  function startBrowserRecognition() {
    const Recognition = getRecognitionConstructor();
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.lang = "nb-NO";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join("")
        .trim();

      optionsRef.current.onText(text);
    };

    recognition.onerror = (event) => {
      if (event.error === "aborted") return;

      const messages: Record<string, string> = {
        "not-allowed": MESSAGES.noMicrophone,
        "service-not-allowed": MESSAGES.noMicrophone,
        "no-speech": MESSAGES.noSpeech,
      };

      optionsRef.current.onError(messages[event.error] ?? MESSAGES.failed);
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      clearTimer();
      if (mountedRef.current) setRecording(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      optionsRef.current.onError(MESSAGES.failed);
      return;
    }

    setRecording(true);
    startTimer();
  }

  function start() {
    if (recording || transcribing) return;

    if (mode === "openai") startOpenAiRecording();
    if (mode === "browser") startBrowserRecognition();
  }

  function stop() {
    clearTimer();

    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();

    recognitionRef.current?.stop();
  }

  return { mode, recording, transcribing, start, stop };
}
