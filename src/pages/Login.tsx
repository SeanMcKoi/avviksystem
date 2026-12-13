import { useState } from "react";
import { card, field, fieldLabel, primaryButton, title } from "../styles";

type Props = {
  onLogin: () => void;
};

function Login({ onLogin }: Props) {
  const [step, setStep] = useState<"intro" | "form">("intro");

  return (
    <div className="mx-auto grid min-h-screen max-w-[440px] grid-rows-[auto_1fr_auto] gap-8 px-5 py-10">
      <div className="grid justify-items-center gap-2 text-center">
        <img src="/turnip-logo.webp" alt="Turnip" className="w-64" />
        <p className="text-3xl font-bold text-heading">AvviksRegistrering</p>
      </div>

      {step === "intro" ? (
        <div className="grid content-start gap-3">
          <h1 className={title}>Velkommen!</h1>
          <p className="text-lg">
            Logg inn for å registrere avvik fra byggeplassen.
          </p>
          <button
            onClick={() => setStep("form")}
            className={`${primaryButton} mt-3 w-full`}
          >
            Logg inn
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onLogin();
          }}
          className={`${card} grid content-start gap-4 p-5`}
        >
          <div>
            <h1 className="text-3xl font-bold">Logg inn</h1>
            <p className="mt-1">Bruk bedriftskontoen din.</p>
          </div>

          <label className={fieldLabel}>
            BrukerID
            <input
              defaultValue="ola.nordmann"
              autoComplete="username"
              className={`${field} h-12`}
            />
          </label>

          <label className={fieldLabel}>
            Passord
            <input
              type="password"
              defaultValue="passord1234"
              autoComplete="current-password"
              className={`${field} h-12`}
            />
          </label>

          <button type="submit" className={`${primaryButton} w-full`}>
            Logg inn med Bedriftskonto
          </button>
        </form>
      )}

      <p className="text-xs">
        Demo: innloggingen er falsk, og alt du registrerer lagres bare mens
        siden er åpen.
      </p>
    </div>
  );
}

export default Login;
