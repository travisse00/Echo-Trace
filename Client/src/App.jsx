// import React from 'react'
import Form from './components/Form'

const waveBars = [22, 38, 58, 30, 74, 46, 92, 60, 42, 80, 54, 96, 36, 66, 28, 52, 84, 40, 62, 24, 48, 34, 70, 20]

const tickerWords = ["Signal", "Noise", "Transcription", "Archive", "Clarity", "Echo"]

function WavePanel() {
  return (
    <div
      className="animate-rise relative mt-10 overflow-hidden rounded-2xl border border-white/10 bg-panel/35 px-4 py-5 backdrop-blur-sm"
      style={{ animationDelay: "540ms" }}
    >
      <div
        aria-hidden="true"
        className="animate-scan pointer-events-none absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-lime/10 to-transparent"
      />
      <div className="flex h-24 items-center gap-[3px]">
        {waveBars.map((height, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={`wave-bar flex-1 rounded-full ${index % 6 === 0 ? "bg-sienna/70" : "bg-lime/60"}`}
            style={{ height: `${height}%`, animationDelay: `${(index % 9) * 95}ms` }}
          />
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.22em] text-mauve/70">
        <span>Signal in</span>
        <span className="text-lime/70">↗</span>
        <span>Text out</span>
      </div>
    </div>
  )
}

function Ticker() {
  return (
    <div aria-hidden="true" className="relative z-10 overflow-hidden border-y border-lime/10 bg-lime/[0.035] py-3.5">
      <div className="animate-ticker flex w-max font-mono text-[10px] uppercase tracking-[0.32em] text-mauve/70">
        {[...tickerWords, ...tickerWords].map((word, index) => (
          <span key={index} className="flex items-center gap-10 pr-10">
            {word}
            <span className="text-sienna/70">✳</span>
          </span>
        ))}
      </div>
      {/* FIX: Replaced the undefined .ticker-track class with the animate-ticker utility so the ticker actually moves. */}
    </div>
  )
}

function App() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div aria-hidden="true" className="grid-veil" />
      <div aria-hidden="true" className="grain-veil" />
      <div aria-hidden="true" className="animate-float pointer-events-none absolute -left-40 top-1/3 h-96 w-96 rounded-full bg-sienna/10 blur-[120px]" />
      <div
        aria-hidden="true"
        className="animate-float pointer-events-none absolute -right-32 top-0 h-[28rem] w-[28rem] rounded-full bg-lime/10 blur-[130px]"
        style={{ animationDelay: "-3s" }}
      />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-7 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="relative grid h-10 w-10 place-items-center rounded-xl border border-lime/25 bg-lime/10 text-lime shadow-[0_0_30px_-12px_rgba(220,243,107,0.9)]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5">
              <path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4" />
            </svg>
            <span className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-sienna ring-4 ring-ink" />
          </span>
          <span className="font-display text-[1.15rem] font-semibold tracking-tight">
            Echo<span className="text-lime">Trace</span>
          </span>
        </div>
        <div className="hidden items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em] text-mauve sm:flex">
          <span className="relative flex h-2 w-2">
            <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-lime/70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
          </span>
          Signal lab / est. 2026
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-6 sm:px-8 lg:pt-10">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <section>
            <div className="animate-rise inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.28em] text-mauve">
              <span className="h-1.5 w-1.5 rounded-full bg-sienna" />
              Audio → Language
            </div>

            <h1 className="mt-6 font-display text-[clamp(3rem,8vw,5.9rem)] font-semibold leading-[0.94] tracking-[-0.055em]">
              <span className="animate-rise block" style={{ animationDelay: "120ms" }}>
                Hear it.
              </span>
              <span className="animate-rise block" style={{ animationDelay: "210ms" }}>
                <span className="relative inline-block text-lime">
                  Trace
                  <svg aria-hidden="true" viewBox="0 0 220 14" fill="none" className="squiggle absolute -bottom-2 left-0 w-full text-sienna/80">
                    <path d="M2 9C38 2 74 12 110 6s72-3 108 3" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </span>{" "}
                it.
              </span>
              <span className="animate-rise block font-serif font-normal italic text-parchment/80" style={{ animationDelay: "300ms" }}>
                Keep every word.
              </span>
            </h1>

            <p className="animate-rise mt-7 max-w-md text-[15px] leading-relaxed text-mauve" style={{ animationDelay: "380ms" }}>
              Drop a recording into the signal chain. EchoTrace pulls the words out of the noise and hands them back as clean, searchable text.
            </p>

            <div
              className="animate-rise mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 font-mono text-[10px] uppercase tracking-[0.2em] text-mauve/80"
              style={{ animationDelay: "460ms" }}
            >
              <span><span className="mr-2 text-lime">01</span>Upload</span>
              <span><span className="mr-2 text-sienna">02</span>Transcribe</span>
              <span><span className="mr-2 text-sea">03</span>Read</span>
            </div>

            <WavePanel />
          </section>

          <section className="animate-rise relative" style={{ animationDelay: "300ms" }}>
            <div
              aria-hidden="true"
              className="absolute -inset-6 -z-10 rounded-[3rem] bg-[conic-gradient(from_140deg_at_50%_50%,rgba(220,243,107,0.16),transparent,rgba(232,121,80,0.18),transparent)] blur-2xl"
            />
            <Form />
          </section>
        </div>
      </main>

      <Ticker />

      <footer className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-7 font-mono text-[9px] uppercase tracking-[0.22em] text-mauve/60 sm:px-8">
        <span>EchoTrace — signal to sentence</span>
        <span>Built for the quiet parts</span>
      </footer>
    </div>
  )
}

export default App
