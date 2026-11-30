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

  const audioRef = useRef(null)

  function handleRemove() {
    audioRef.current.value = "";
    setAudio(null)
    // formData.delete("Audio")
  }

  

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
    if(!audio) {
      return setError("Please select a file")
    }

    const formData = new FormData()

    formData.append("Audio", audio)

    try {
      const response = await fetch(`${url}/upload/uploadAudio`, {
        method: "POST",
        body: formData
      })

      if(!response.ok) {
        return setError("An error occured")
      }

      const { upload_id } = await response.json();

      checkStatus(upload_id)

    } catch (error) {
      return setError(error.message)
    }
  }

  async function checkStatus(upload_id) {
    const res = await fetch(`${url}/upload/transcriptionStatus/${upload_id}`)

      if(!res.ok) {
        return setError("An error occured")
      }

      const data = res.json()

      if (data.statu === "processing") {
        return setTimeout(() => {
          sendAudio()
        }, 2000)
      }

      if (data.statu === "error") {
        return setError(data.error)
      }  

      if(data.statu === "completed") {
        return setText(data.text)
      }
  }
  return (
    <div>
      
      <input 
        ref={audioRef}
        type="file"  
        onChange={(e) => {
          handleSelect(e)
          // console.log(e.target.files[0])
        }}
        name="" 
        accept="audio/MP3,audio/MPEG,audio/wav,audio/bwf,audio/pcm" 
        id="" 
      />
      
      <div>
        {audio ?
        <div>
          <p>Audio Name: {audio.name}</p>
          <p>Audio Size: {(audio.size/1048576).toFixed(2)}mb</p>
          <p>Audio Type: {audio.type}</p>
          <button onClick={() => handleRemove()}>Remove</button>
          <button onClick={() => sendAudio()}>Transcribe</button>
        </div>
        : ""
      }
      {error ? error : ""}
      </div>

      {text ? text : ""}
      
      
    </div>
  )
}

export default Form

// const formData = new FormData();

// formData.append("username", "Travis");
// formData.append("audio", audioFile);