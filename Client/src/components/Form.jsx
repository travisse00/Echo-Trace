// import React from 'react'

import { useRef, useState } from "react"

  // const formData = new FormData()

  const fileTypes = [
    "audio/mp3", "audio/mpeg", "audio/wav", "audio/bwf", "audio/pcm"
  ]

function Form() {
  const [audio, setAudio] = useState(null)
  const [error, setError] = useState("")

  function handleRemove() {
    audioRef.current.value = "";
    setAudio(null)
  }

  const audioRef = useRef(null)

  function handleSelect(e) {

    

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
    // formData.append("Audio", e.target.files[0])
    // console.log(formData)
    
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
        </div>
        : ""
      }
      {error ? error : ""}
      </div>


      
      
    </div>
  )
}

export default Form

// const formData = new FormData();

// formData.append("username", "Travis");
// formData.append("audio", audioFile);