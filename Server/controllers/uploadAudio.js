
const uploadAudio = async (req, res) => {
    try {
        if(!req.file) {
        return res.status(400).json({message: "No audio file uploaded."})
    }

    if(!req.file?.mimetype.includes("audio/")) {
        return res.status(400).json({message: "Only audio files should be uplaoded."})
    }

    if(req.file?.size > 26214400) {
        return res.status(413).json({message: "Audio file is too big, upload must not exceed 25mb"})
    }

    const headers = {
            "Authorization": `${process.env.ASSEMBLY_API_KEY}`
        }

    let response = await fetch(process.env.ASSEMBLYAI_URL, 
       {
        method: "POST",
        headers,
        body: req.file.buffer
       }
    );

    if(!response.ok){
        return res.status(502).json({message: "Error uploading audio file"})
    }
    const body = await response.json()

    const uploadUrl = body.upload_url;

    

    response = await fetch("https://api.assemblyai.com/v2/transcript", {
        method: "POST",
        headers: {...headers, "Content-Type": "application/json"},
        body: JSON.stringify({
            audio_url: uploadUrl
        })
    })

    if(!response.ok){
        return res.status(502).json({message: "Error uploading audio file"})
    }

    const resp = await response.json()

    res.status(200).json(resp)
    } catch (error) {
        res.status(500).json({message: "Internal server error"})
    }
}


const checkStatus = async (req, res) => {
    try {
        const { id } = req.params;

    const headers = {
            "Authorization": `${process.env.ASSEMBLY_API_KEY}`
        }

    const response = await fetch(`https://api.assemblyai.com/v2/transcript/${id}`, {
        headers,
    })

    if(!response.ok) {
        return res.status(502).json({message: "Error transcribing audio"})
    }

    const transcriptionResult = await response.json();

    let { status , text, error } = transcriptionResult;

    

    if (status === "completed") {
        return res.status(200).json({message: "Transcription Completed.", transcriptionResult, text})
    }

    if (status === "processing") {
        return res.status(200).json({message: `Transcription still ${status}.`, status})
    }

    if (status === "queued") {
        return res.status(200).json({message: `Transcription currently ${status}.`, status})
    }

    if (status === "error") {
        return res.status(502).json({message: "Transcription failed.", error})
    } else {
        return res.status(502).json({message: "Something went wrong", status})
    }
    } catch (error) {
        return res.status(500).json({message: "Internal server error"})
    }
}

module.exports = {
    uploadAudio,
    checkStatus
}