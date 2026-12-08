"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  FileJson,
  KeyRound,
  Lightbulb,
  Mail,
  ShieldCheck,
  Smartphone,
  X,
  ZoomIn,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/i18n-context";

type ZoomedImage = { src: string; alt: string };

/** Ikonice za "Šta ti treba", istim redom kao guide.needs u rečniku. */
const NEED_ICONS = [Smartphone, KeyRound, Mail] as const;

/**
 * Slike su odvojene po jeziku:
 *   public/guide/sr/step-1.webp … step-8.webp
 *   public/guide/en/step-1.webp … step-8.webp
 * Isticanje (krug/okvir oko dugmeta) crtaj direktno na slici.
 */
const shotSrc = (locale: string, index: number) =>
  `/guide/${locale}/step-${index + 1}.webp`;

function PhoneShot({
  src,
  alt,
  zoomLabel,
  onOpen,
}: {
  src: string;
  alt: string;
  zoomLabel: string;
  onOpen: (image: ZoomedImage) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen({ src, alt })}
      aria-label={`${zoomLabel}: ${alt}`}
      className="group relative mx-auto block w-full max-w-50 rounded-[2.2rem] border-[6px] border-line bg-panel-hi shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal sm:max-w-55 md:max-w-60"
    >
      <div className="relative aspect-9/19.5 w-full overflow-hidden rounded-[1.75rem]">
        <Image
          key={src}
          src={src}
          alt={alt}
          fill
          priority
          className="object-cover object-top motion-safe:animate-fade-up"
          sizes="(min-width: 768px) 240px, 220px"
        />
      </div>
      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-void/80 px-2 py-1 text-[11px] text-mist backdrop-blur">
        <ZoomIn size={12} aria-hidden="true" />
        {zoomLabel}
      </span>
    </button>
  );
}

function Lightbox({
  image,
  closeLabel,
  onClose,
}: {
  image: ZoomedImage | null;
  closeLabel: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (image && !dialog.open) dialog.showModal();
    if (!image && dialog.open) dialog.close();
  }, [image]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto max-h-[92dvh] w-[min(92vw,420px)] overflow-hidden rounded-2xl border border-line bg-panel p-0 backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      {image && (
        <div className="relative flex justify-center">
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="absolute right-2 top-2 z-10 rounded-full bg-void/80 p-2.5 text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.src}
            alt={image.alt}
            className="max-h-[92dvh] w-auto max-w-full object-contain"
          />
        </div>
      )}
    </dialog>
  );
}

export function ExportGuide({ onContinue }: { onContinue: () => void }) {
  // Ako tvoj useI18n ne vraća locale, dodaj ga u context (ili ga uzmi iz params rute).
  const { t, locale } = useI18n();
  const { guide } = t;

  const total = guide.steps.length;
  const [current, setCurrent] = useState(0);
  const [zoomed, setZoomed] = useState<ZoomedImage | null>(null);

  const step = guide.steps[current];
  const isFirst = current === 0;
  const isLast = current === total - 1;
  const progress = ((current + 1) / total) * 100;
  const stepCounter = `${guide.stepLabel} ${current + 1} ${guide.of} ${total}`;

  const go = (next: number) =>
    setCurrent(Math.min(Math.max(next, 0), total - 1));

  // Strelice levo/desno menjaju korak (osim kad je slika uvećana)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoomed) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") setCurrent((c) => Math.min(c + 1, total - 1));
      if (e.key === "ArrowLeft") setCurrent((c) => Math.max(c - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoomed, total]);

  const nav = (
    <>
      <button
        type="button"
        onClick={() => go(current - 1)}
        disabled={isFirst}
        aria-label={guide.prev}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-line px-4 py-3 text-sm font-medium text-ink transition-opacity disabled:opacity-30"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        <span className="hidden min-[420px]:inline">{guide.prev}</span>
      </button>

      {isLast ? (
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-signal px-5 py-3 text-sm font-semibold text-void transition-transform active:scale-[0.98] sm:flex-none"
        >
          <Check size={16} aria-hidden="true" />
          {guide.next}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => go(current + 1)}
          className="group inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-void transition-transform active:scale-[0.98] sm:flex-none"
        >
          {guide.nextStep}
          <ArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      )}
    </>
  );

  return (
    // Bez animate-fade-up na korenu: transform na roditelju kvari sticky/fixed elemente.
    <div className="w-full min-w-0">
      {/* Uvod: smiri korisnika pre nego što vidi korake */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-signal-soft px-2.5 py-1 text-xs font-medium text-signal">
            <Clock size={12} aria-hidden="true" />
            {guide.duration}
          </span>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {guide.title}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-mist">
            {guide.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onContinue}
          className="self-start whitespace-nowrap py-1 text-sm text-mist underline-offset-4 hover:text-ink hover:underline"
        >
          {guide.skip}
        </button>
      </header>

      {/* Šta ti treba */}
      <section aria-labelledby="guide-needs" className="mt-6">
        <h3 id="guide-needs" className="sr-only">
          {guide.needsTitle}
        </h3>
        <ul className="grid gap-3 sm:grid-cols-3">
          {guide.needs.map((need, i) => {
            const Icon = NEED_ICONS[i] ?? Check;
            return (
              <li
                key={need.title}
                className="flex min-w-0 gap-3 rounded-2xl border border-line bg-panel p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-signal-soft text-signal">
                  <Icon size={16} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{need.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-mist">
                    {need.desc}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Jedan korak u jednom trenutku */}
      <section
        aria-label={guide.title}
        className="mt-6 rounded-3xl border border-line bg-panel"
      >
        <div
          className="h-1 w-full overflow-hidden rounded-t-3xl bg-panel-hi"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={current + 1}
          aria-label={stepCounter}
        >
          <div
            className="h-full bg-signal transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="grid gap-6 p-4 sm:gap-8 sm:p-8 md:grid-cols-[minmax(0,1fr)_240px] md:items-center md:gap-12">
          <div className="min-w-0">
            <div aria-live="polite">
              <p className="text-sm font-medium text-signal">{stepCounter}</p>
              <h3 className="mt-2 font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
                {step.title}
              </h3>
              {step.desc && (
                <p className="mt-3 text-[15px] leading-relaxed text-mist">
                  {step.desc}
                </p>
              )}
              {step.tip && (
                <p className="mt-4 flex gap-2 rounded-xl border border-signal/30 bg-signal-soft/40 p-3 text-sm leading-relaxed text-ink">
                  <Lightbulb
                    size={16}
                    className="mt-0.5 shrink-0 text-signal"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">{step.tip}</span>
                </p>
              )}
            </div>

            {/* Tačkice: skok na bilo koji korak */}
            <ol
              className="mt-5 flex flex-wrap items-center gap-x-1 sm:mt-6"
              aria-label={guide.stepsNav}
            >
              {guide.steps.map((s, i) => (
                <li key={s.title}>
                  {/* Veća zona dodira (24px), vidljiva tačkica ostaje mala */}
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`${guide.stepLabel} ${i + 1}`}
                    aria-current={i === current ? "step" : undefined}
                    className="flex h-6 items-center px-0.5"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all ${
                        i === current
                          ? "w-7 bg-signal"
                          : i < current
                            ? "w-2 bg-signal/50"
                            : "w-2 bg-line"
                      }`}
                    />
                  </button>
                </li>
              ))}
            </ol>

            {/* Desktop: dugmad pored teksta */}
            <div className="mt-8 hidden gap-3 md:flex">{nav}</div>
          </div>

          <PhoneShot
            src={shotSrc(locale, current)}
            alt={`${stepCounter}: ${step.title}`}
            zoomLabel={guide.zoom}
            onOpen={setZoomed}
          />
        </div>

        {/* Mobilni i tablet: dugmad su zalepljena za dno kartice dok se kartica vidi */}
        <div className="sticky bottom-0 z-20 flex gap-3 rounded-b-3xl border-t border-line bg-panel/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
          {nav}
        </div>
      </section>

      {/* Kratko podsećanje na 3 bitne opcije */}
      <aside
        aria-label={guide.settingsTitle}
        className="mt-6 rounded-2xl border border-line bg-panel p-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <FileJson size={16} className="text-signal" aria-hidden="true" />
          {guide.settingsTitle}
        </div>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
          {guide.settings.map((s) => (
            <li key={s.label} className="min-w-0 rounded-lg bg-panel-hi px-3 py-2">
              <span className="block text-xs text-mist">{s.label}</span>
              <span className="wrap-break-word font-medium text-ink">{s.value}</span>
            </li>
          ))}
        </ul>
      </aside>

      <p className="mt-6 flex items-start gap-2 pb-[env(safe-area-inset-bottom)] text-sm text-mist">
        <ShieldCheck
          size={18}
          className="mt-0.5 shrink-0 text-signal"
          aria-hidden="true"
        />
        <span className="min-w-0">{guide.privacy}</span>
      </p>

      <Lightbox
        image={zoomed}
        closeLabel={guide.close}
        onClose={() => setZoomed(null)}
      />
    </div>
  );
}