import { useRef, useState } from "react";
import type { Deviation, SeverityType } from "../types/Deviation";
import { CATEGORIES } from "../types/Deviation";
import SpeechCapture from "../components/SpeechCapture";
import { suggestDeviation } from "../utils/api";

type Props = {
  onRegister: (deviation: Deviation) => void;
  navigateBack: () => void;
  setNotice: (message: string) => void;
};

export default function RegisterDeviation({
  onRegister,
  navigateBack,
  setNotice,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [severity, setSeverity] = useState<SeverityType>("Middels");
  const [image, setImage] = useState<string | null>(null);
  const [transcript, setTranscript] = useState("");
  const [suggesting, setSuggesting] = useState(false);

  function resetForm() {
    setTitle("");
    setDescription("");
    setCategory("");
    setSeverity("Middels");
    setImage(null);
    setTranscript("");
    setSuggesting(false);

    if (fileRef.current) fileRef.current.value = "";
  }

  function handleImage(file?: File) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotice("Velg en gyldig bildefil.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setNotice("Bildet må være mindre enn 10 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const img = new Image();

      img.onload = () => {
        const scale = Math.min(1200 / img.width, 1200 / img.height, 1);
        const canvas = document.createElement("canvas");

        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const context = canvas.getContext("2d");

        if (!context) {
          setNotice("Kunne ikke behandle bildet.");
          return;
        }

        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        setImage(canvas.toDataURL("image/jpeg", 0.72));
        setNotice("");
      };

      img.onerror = () => setNotice("Kunne ikke lese bildet.");
      img.src = String(reader.result);
    };

    reader.onerror = () => setNotice("Kunne ikke laste opp bildet.");
    reader.readAsDataURL(file);
  }

  const canSuggest = Boolean(transcript.trim() || image);

  async function fillWithAi() {
    if (!canSuggest || suggesting) return;

    setSuggesting(true);

    try {
      const suggestion = await suggestDeviation({ text: transcript, image });

      setTitle(suggestion.title);
      setDescription(suggestion.description);
      setCategory(suggestion.category);
      setSeverity(suggestion.severity);
      setNotice("Skjemaet er fylt ut. Se over før du registrerer.");
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : "Kunne ikke lage forslag.",
      );
    } finally {
      setSuggesting(false);
    }
  }

  function register() {
    if (!title.trim() || !description.trim() || !category) {
      setNotice("Fyll ut avvik, beskrivelse og kategori før du registrerer.");
      return;
    }

    const now = Date.now();

    onRegister({
      id: now,
      title: title.trim(),
      description: description.trim(),
      category,
      severity,
      date: new Date().toLocaleDateString("nb-NO"),
      createdAt: now,
      image,
      status: "Ny",
      comments: [],
    });

    resetForm();
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">NY REGISTRERING</p>
          <h1>Registrer nytt avvik</h1>
          <p className="subheading">
            Snakk inn avviket, legg ved et bilde hvis du har det, og la AI
            fylle ut skjemaet.
          </p>
        </div>
      </div>

      <section className="panel form-panel">
        <div className="section-title">
          <b className="step-number">1</b>
          <div>
            <h2>Snakk inn avviket</h2>
            <p>Si hva som har skjedd, hvor og hvorfor. Du kan rette teksten.</p>
          </div>
        </div>

        <SpeechCapture
          transcript={transcript}
          onTranscriptChange={setTranscript}
          setNotice={setNotice}
        />

        <div className="form-divider" />

        <div className="section-title">
          <b className="step-number">2</b>
          <div>
            <h2>Bilde (valgfritt)</h2>
            <p>Legg ved et bilde som dokumentasjon.</p>
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="visually-hidden"
          onChange={(event) => handleImage(event.target.files?.[0])}
        />

        {!image ? (
          <div className="upload-box">
            <div className="upload-symbol">↑</div>
            <h3>Last opp et bilde</h3>
            <p>PNG, JPG eller JPEG · Maks 10 MB</p>
            <button
              className="button secondary"
              onClick={() => fileRef.current?.click()}>
              Velg bilde
            </button>
          </div>
        ) : (
          <div className="image-preview">
            <img src={image} alt="Forhåndsvisning av avviksbilde" />
            <div>
              <strong>Bilde lagt til</strong>
              <p>Bildet brukes som dokumentasjon.</p>
              <button
                className="button subtle"
                onClick={() => {
                  setImage(null);
                  if (fileRef.current) fileRef.current.value = "";
                }}>
                Fjern bilde
              </button>
            </div>
          </div>
        )}

        <div className="ai-box">
          <div>
            <strong>✧ Fyll ut skjema med AI</strong>
            <p>
              AI lager forslag fra teksten og bildet. Se over før du
              registrerer.
            </p>
          </div>
          <button
            className="button secondary"
            disabled={!canSuggest || suggesting}
            onClick={fillWithAi}>
            {suggesting ? "Lager forslag..." : "Fyll ut skjema"}
          </button>
        </div>

        <div className="form-divider" />

        <div className="section-title">
          <b className="step-number">3</b>
          <div>
            <h2>Informasjon om avviket</h2>
            <p>Fyll inn detaljene nedenfor.</p>
          </div>
        </div>

        <div className="form-grid">
          <label className="field full">
            <span>Hva gjelder avviket? *</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="F.eks. Vannlekkasje på lageret"
            />
          </label>

          <label className="field full">
            <span>Beskrivelse *</span>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Beskriv hva som har skjedd, og hvor det skjedde..."
            />
          </label>

          <div className="field full">
            <span>Kategori *</span>
            <div className="category-options">
              {CATEGORIES.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={
                    category === item
                      ? "category-chip selected"
                      : "category-chip"
                  }
                  onClick={() => setCategory(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>

          <label className="field">
            <span>Alvorlighetsgrad</span>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as SeverityType)}>
              <option>Lav</option>
              <option>Middels</option>
              <option>Høy</option>
            </select>
          </label>
        </div>

        <div className="privacy-note">
          <strong>Om denne demoen</strong>
          <p>
            Avvik lagres lokalt i nettleseren din. Når AI er på, sendes
            opptaket, teksten og bildet til OpenAI for å lage forslaget.
            Lydopptaket lagres ikke. Med nettleserens talegjenkjenning kan
            nettleseren sende lyden til sin egen tjeneste. Demoen har ikke ekte
            tilgangsstyring eller anonym innrapportering.
          </p>
        </div>

        <div className="form-actions">
          <button
            className="button secondary"
            onClick={() => {
              resetForm();
              navigateBack();
            }}>
            Avbryt
          </button>
          <button className="button primary" onClick={register}>
            ✓ Registrer avvik
          </button>
        </div>
      </section>
    </>
  );
}
