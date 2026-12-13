function WhoSees() {
  return (
    <div className="grid gap-1.5">
      <p className="text-base font-bold">Hvem ser meldingen din?</p>
      <p className="rounded-xl bg-panel p-4 text-sm">
        Sendes til HMS-ansvarlig i prosjektet ditt. Når avviket deles med andre
        prosjekter, fjernes navnet ditt.
      </p>
    </div>
  );
}

export default WhoSees;
