const { MAX_FILE_SIZE, isSupportedAudio, hasSupportedSignature } = require("../utilities/audioValidation");

// FIX: Imported signature validation so MIME/extension spoofing is checked against the actual file header.

const DEFAULT_UPLOAD_URL = "https://api.assemblyai.com/v2/upload";
const DEFAULT_TRANSCRIPT_URL = "https://api.assemblyai.com/v2/transcript";
const DEFAULT_API_TIMEOUT_MS = 30000;
const DEFAULT_UPLOAD_TIMEOUT_MS = 300000;

function normalizeBaseUrl(value, fallback) {
    return (value || fallback).replace(/\/+$/, "");
}

function parseTimeout(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const UPLOAD_URL = normalizeBaseUrl(process.env.ASSEMBLYAI_URL, DEFAULT_UPLOAD_URL);
const TRANSCRIPT_URL = normalizeBaseUrl(process.env.ASSEMBLYAI_TRANSCRIPT_URL, DEFAULT_TRANSCRIPT_URL);

// FIX: Moved AssemblyAI URLs into normalized defaults so missing/misconfigured env values no longer become fetch(undefined).
const API_TIMEOUT_MS = parseTimeout(process.env.ASSEMBLYAI_TIMEOUT_MS, DEFAULT_API_TIMEOUT_MS);
const UPLOAD_TIMEOUT_MS = parseTimeout(process.env.ASSEMBLYAI_UPLOAD_TIMEOUT_MS, DEFAULT_UPLOAD_TIMEOUT_MS);

// FIX: Split the upload timeout from the status timeout. A multi-megabyte audio upload routinely needs more than 30 seconds, while status checks should stay short.

function getHeaders() {
    if (!process.env.ASSEMBLY_API_KEY) {
        const error = new Error("ASSEMBLY_API_KEY is not configured on the server.");
        error.status = 500;
        throw error;
    }

    return {
        Authorization: process.env.ASSEMBLY_API_KEY,
    };
}

// FIX: Validated the AssemblyAI key before making requests so a missing key returns a clear error instead of a confusing 401/500.
async function fetchAssemblyAI(url, options = {}, timeoutMs = API_TIMEOUT_MS) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timeout);
    }
}

// FIX: Added a timeout so a stalled AssemblyAI request cannot hang the Express request forever.
async function getApiError(response) {
    try {
        const body = await response.json();
        return body.error || body.message || `AssemblyAI request failed (${response.status}).`;
    } catch {
        return `AssemblyAI request failed (${response.status}).`;
    }
}

// FIX: Read the upstream error body so the client receives the real failure reason instead of only a generic 502 message.
const uploadAudio = async (req, res) => {
    try {
        if(!req.file) {
        return res.status(400).json({message: "No audio file uploaded."})
    }

    if (!isSupportedAudio(req.file)) {
        return res.status(400).json({ message: "Only MP3, MPEG, WAV, BWF, or PCM audio files are allowed." })
    }

    if(req.file?.size > MAX_FILE_SIZE) {
        return res.status(413).json({message: "Audio file is too big, upload must not exceed 25mb"})
    }

    if (!hasSupportedSignature(req.file)) {
        return res.status(400).json({ message: "The uploaded file does not look like a valid audio file." })
    }

    // FIX: Rejected files whose content signature does not match a supported audio container before calling AssemblyAI.

    const headers = getHeaders();

    let response = await fetchAssemblyAI(UPLOAD_URL,
       {
        method: "POST",
        headers,
        body: req.file.buffer
       },
       UPLOAD_TIMEOUT_MS
    );

    // FIX: Uploads now use the longer ASSEMBLYAI_UPLOAD_TIMEOUT_MS budget instead of the 30s status timeout, so large files are not aborted mid-transfer.

    if(!response.ok){
        const error = await getApiError(response);
        console.error("AssemblyAI upload failed:", response.status, error);
        return res.status(502).json({message: "Error uploading audio file", error})
    }
    const body = await response.json()

    const uploadUrl = body.upload_url;

    if (!uploadUrl) {
        console.error("AssemblyAI upload response did not include upload_url.");
        return res.status(502).json({ message: "AssemblyAI did not return an upload URL.", error: "Missing upload_url" })
    }

    // FIX: Guarded against a missing upload_url so a malformed upstream response cannot queue a broken transcript request.
    response = await fetchAssemblyAI(TRANSCRIPT_URL, {
        method: "POST",
        headers: {...headers, "Content-Type": "application/json"},
        body: JSON.stringify({
            audio_url: uploadUrl
        })
    })

    if(!response.ok){
        const error = await getApiError(response);
        console.error("AssemblyAI transcript creation failed:", response.status, error);
        return res.status(502).json({message: "Error creating transcription", error})
    }

    const resp = await response.json()

    if (!resp.id) {
        console.error("AssemblyAI transcript response did not include an id.");
        return res.status(502).json({ message: "AssemblyAI did not return a transcription id.", error: "Missing transcription id" })
    }

    return res.status(200).json({
        message: "Audio uploaded and transcription queued.",
        id: resp.id,
        status: resp.status,
        transcriptionResult: resp,
    })

    // FIX: Returned the id together with status and the full upstream result, keeping the upload contract explicit and consistent.
    } catch (error) {
        console.error("uploadAudio failed:", error);
        const status = error.name === "AbortError" ? 504 : error.status || 500;
        const timeoutMessage = "The audio could not be sent to AssemblyAI before the upload timeout. Check your connection or try a smaller file.";
        const detail = error.name === "AbortError" ? timeoutMessage : error.message;
        return res.status(status).json({
            message: status === 504 ? timeoutMessage : "Internal server error",
            error: detail,
        })
    }
    // FIX: Gave upload timeouts an actionable message that explains the upload was interrupted, not that the transcript failed.
}


const checkStatus = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ message: "Transcription id is required." })
        }

    const headers = getHeaders();

    const response = await fetchAssemblyAI(`${TRANSCRIPT_URL}/${encodeURIComponent(id)}`, {
        headers,
    })

    if(!response.ok) {
        const error = await getApiError(response);
        console.error("AssemblyAI status check failed:", response.status, error);
        return res.status(502).json({message: "Error transcribing audio", error})
    }

    const transcriptionResult = await response.json();
    const { status, text, error } = transcriptionResult;

    const payload = {
        status,
        transcriptionResult,
        text: text || "",
    };

    // FIX: Every valid AssemblyAI status now returns the same payload shape, including transcriptionResult for queued/processing.
    if (status === "completed") {
        return res.status(200).json({message: "Transcription Completed.", ...payload})
    }

    if (status === "processing") {
        return res.status(200).json({message: `Transcription still ${status}.`, ...payload})
    }

    if (status === "queued") {
        return res.status(200).json({message: `Transcription currently ${status}.`, ...payload})
    }

    if (status === "error") {
        console.error("AssemblyAI transcription error:", error);
        return res.status(502).json({message: "Transcription failed.", error, ...payload})
    }

    console.error("Unexpected AssemblyAI transcription status:", status);
    return res.status(502).json({message: "Unexpected transcription status.", ...payload})
    } catch (error) {
        console.error("checkStatus failed:", error);
        const status = error.name === "AbortError" ? 504 : error.status || 500;
        const detail = error.name === "AbortError" ? "The AssemblyAI status check timed out." : error.message;
        return res.status(status).json({
            message: status === 504 ? "The AssemblyAI status check timed out." : "Internal server error",
            error: detail,
        })
    }
    // FIX: Made timeout responses user-readable while keeping non-timeout errors available for debugging.
}

module.exports = {
    uploadAudio,
    checkStatus
}

// FIX: Added logging, timeout handling, encoded ids, and consistent error bodies to the status endpoint.
