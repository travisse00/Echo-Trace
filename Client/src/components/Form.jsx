// import React from 'react'

import { useRef, useState } from "react"

  

  const url = import.meta.env.VITE_BACKEND_URL;

  const fileTypes = [
    "audio/mp3", "audio/mpeg", "audio/wav", "audio/bwf", "audio/pcm"
  ]


function Form() {

  

  const [audio, setAudio] = useState(null)
  const [error, setError] = useState("")
  const [text, setText] = useState("")
  const [loading, setLoading] = useState(false)
  // const [status, setStatus] = useState("")

  const audioRef = useRef(null)

  function handleRemove() {
    audioRef.current.value = "";
    setAudio(null)
    // formData.delete("Audio")
    setError("")
  }

  // npm install -g @opencode/cli

  async function handleSelect(e) {

    if(!e.target.files[0]) {
      return setError("Please select a file");
    }
    

      if (!fileTypes.includes(e.target.files[0].type)){
        e.target.value = ""
        setAudio(null)
        return setError("Only audio files should be selected.")
      }

      if (e.target.files[0].size > 26214400) {
        e.target.value = ""
        setAudio(null)
        return setError("File must be less than or equal to 25mb")
      }

      

    setError("")
    setAudio(e.target.files[0])
    
  }

  async function sendAudio() {
    setError("")
    if(!audio) {
      return setError("Please select a file")
    }

    const formData = new FormData()

    formData.append("Audio", audio)

    setLoading(true)

    try {
      const response = await fetch(`${url}/upload/uploadAudio`, {
        method: "POST",
        body: formData
      })

      if(!response.ok) {
        setError("An error occured")
        setLoading(false)
      }

      const { id } = await response.json();

      setTimeout(() => {
        checkStatus(id)
      }, 2000)

    } catch (error) {
      return setError(error.message)
    } 
  }

  async function checkStatus(id) {
    try {
      const res = await fetch(`${url}/upload/transcriptionStatus/${id}`)

      if(!res.ok) {
        return setError("An error occured")
      }

      const data = await res.json()

      if (data.transcriptionResult.status === "processing") {
        return setTimeout(() => {
          checkStatus(id)
        }, 2000)
      }

      if (data.transcriptionResult.status === "queued") {
        return setTimeout(() => {
          checkStatus(id)
        }, 2000)
      }

      if (data.transcriptionResult.status === "error") {
        return setError(data.error)
      }
        

      if(data.transcriptionResult.status === "completed") {
        return setText(data.transcriptionResult.text)
      }

      // setStatus(data.transcriptionResult.status)
      console.log(data.transcriptionResult.status)

      setLoading(false)
    } catch (error) {
      setError(error.message)
    }
  }
  return (
    <div className="group relative rounded-[1.9rem] border border-white/10 bg-panel/60 p-[1px] shadow-[0_40px_90px_-35px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-transform duration-500 ease-out hover:-translate-y-1.5">
      <div className="pointer-events-none absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-lime/80 to-transparent opacity-80" />
      <div className="relative overflow-hidden rounded-[calc(1.9rem-1px)] bg-ink-soft/90 px-5 py-6 sm:px-7 sm:py-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-lime/10 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />

        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-lime/80">01 / ingest audio</p>
            <h2 className="mt-2 font-display text-[1.7rem] font-medium leading-none tracking-tight text-parchment sm:text-[2rem]">
              Send a recording
            </h2>
          </div>
          <div className="animate-float relative mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-sienna/30 bg-sienna/10 text-sienna">
            <span className="animate-pulse-ring absolute inset-0 rounded-full border border-sienna/40" />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="h-5 w-5">
              <path d="M12 3v10" />
              <path d="M8 6.5v5a4 4 0 0 0 8 0v-5" />
              <path d="M5 11v1a7 7 0 0 0 14 0v-1" />
            </svg>
          </div>
        </div>

        <div className="relative mt-6 rounded-2xl border border-dashed border-white/15 bg-ink/60 p-4 transition-colors duration-300 hover:border-lime/40 focus-within:border-lime/60">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-lime/20 bg-lime/10 text-lime">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                <path d="M12 16V4m0 0L8 8m4-4 4 4" />
                <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium tracking-tight text-parchment">Choose an audio file</p>
              <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-mauve">MP3 · WAV · BWF · PCM / 25 MB</p>
            </div>
          </div>
          <input
            ref={audioRef}
            type="file"
            onChange={(e) => {
              handleSelect(e)
            }}
            name=""
            accept="audio/MP3,audio/MPEG,audio/wav,audio/bwf,audio/pcm"
            id="audio-input"
            className="mt-4 block w-full cursor-pointer bg-transparent font-mono text-[10px] leading-relaxed text-mauve file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-lime file:px-4 file:py-2 file:font-mono file:text-[10px] file:uppercase file:tracking-[0.16em] file:text-ink file:shadow-[0_0_24px_-6px_rgba(220,243,107,0.7)] file:transition-colors file:duration-300 hover:file:bg-parchment"
          />
        </div>

        {audio ? (
          <div className="animate-pop relative mt-5 overflow-hidden rounded-2xl border border-white/10 bg-panel/40 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[0.26em] text-lime/70">Selected signal</p>
                <p className="mt-1.5 truncate text-sm font-medium text-parchment">
                  Audio Name: <span className="text-parchment/85">{audio.name}</span>
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-sea/25 bg-sea/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-sea">
                ready
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/5 bg-ink/50 p-3">
                <p className="font-mono text-[9px] uppercase tracking-widest text-mauve">Audio Size</p>
                <p className="mt-1 font-mono text-sm text-lime">{(audio.size/1048576).toFixed(2)} mb</p>
              </div>
              <div className="rounded-xl border border-white/5 bg-ink/50 p-3">
                <p className="font-mono text-[9px] uppercase tracking-widest text-mauve">Audio Type</p>
                <p className="mt-1 truncate font-mono text-[11px] text-parchment">{audio.type}</p>
              </div>
            </div>

            <div aria-hidden="true" className="mt-4 flex h-7 items-end gap-[3px]">
              {[22, 46, 30, 68, 40, 84, 52, 96, 36, 72, 28, 56, 90, 44, 64, 26].map((height, index) => (
                <span
                  key={index}
                  className="wave-bar flex-1 rounded-full bg-lime/35"
                  style={{ height: `${height}%`, animationDelay: `${index * 70}ms` }}
                />
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                onClick={() => handleRemove()}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-mauve transition-all duration-300 hover:border-sienna/40 hover:bg-sienna/10 hover:text-sienna active:scale-95"
              >
                Remove
              </button>
              <button
                onClick={() => sendAudio()}
                disabled={loading}
                className="btn-shine relative flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-lime px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-ink shadow-[0_10px_30px_-10px_rgba(220,243,107,0.75)] transition-all duration-300 hover:bg-parchment hover:shadow-[0_14px_36px_-10px_rgba(243,233,214,0.6)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-lime"
              >
                <span className="relative z-10">Transcribe</span>
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="relative z-10 h-4 w-4">
                  <path d="M4 10h11m0 0-4-4m4 4-4 4" />
                </svg>
              </button>
            </div>
          </div>
        ) : null}

        {error ? (
          <div role="alert" className="animate-shake mt-4 flex items-start gap-3 rounded-xl border border-sienna/30 bg-sienna/10 px-4 py-3 text-xs text-parchment/90">
            <span className="mt-0.5 font-mono font-medium text-sienna">!</span>
            <span>{error}</span>
          </div>
        ) : null}

        {loading ? (
          <div className="animate-pop mt-4 overflow-hidden rounded-xl border border-lime/20 bg-lime/[0.06] px-4 py-3">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-parchment/80">
              <span className="flex items-center gap-2">
                <span className="flex gap-1">
                  <span className="animate-dots h-1.5 w-1.5 rounded-full bg-lime" />
                  <span className="animate-dots h-1.5 w-1.5 rounded-full bg-lime [animation-delay:180ms]" />
                  <span className="animate-dots h-1.5 w-1.5 rounded-full bg-lime [animation-delay:360ms]" />
                </span>
                Loading...
              </span>
              <span className="text-lime/70">processing</span>
            </div>
            <div className="progress-track mt-3 h-1 overflow-hidden rounded-full bg-lime/10" />
          </div>
        ) : null}

        {text ? (
          <div className="transcript-shell animate-rise relative mt-5 rounded-2xl border border-white/10 bg-parchment/[0.04] p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.28em] text-lime/80">02 / transcript</p>
              <span aria-hidden="true" className="font-serif text-2xl italic leading-none text-sienna/70">“</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap font-serif text-[1.35rem] leading-relaxed text-parchment/95">{text}</p>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default Form

// const formData = new FormData();

// formData.append("username", "Travis");
// formData.append("audio", audioFile);
