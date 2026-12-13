import type { ReactNode } from "react";

const DESKTOP_WIDTH = {
  narrow: "md:max-w-xl",
  normal: "md:max-w-5xl",
  wide: "md:max-w-6xl",
};

type Props = {
  backLabel?: string;
  onBack: () => void;
  width?: keyof typeof DESKTOP_WIDTH;
  children: ReactNode;
};

function Screen({
  backLabel = "Tilbake",
  onBack,
  width = "normal",
  children,
}: Props) {
  return (
    <div
      className={`mx-auto max-w-[440px] px-5 pb-12 md:px-8 ${DESKTOP_WIDTH[width]}`}
    >
      <header className="flex items-center justify-between py-4 md:py-6">
        <button onClick={onBack} className="text-base font-semibold">
          ‹ {backLabel}
        </button>
        <img src="/turnip-logo.webp" alt="Turnip" className="w-28 md:w-36" />
      </header>

      {children}
    </div>
  );
}

export default Screen;
