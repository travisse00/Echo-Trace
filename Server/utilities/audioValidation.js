const path = require("path");

const MAX_FILE_SIZE = 25 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set([".mp3", ".mpeg", ".wav", ".bwf", ".pcm"]);

const ALLOWED_MIME_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/bwf",
  "audio/x-bwf",
  "audio/pcm",
  "audio/l16",
  "audio/x-pcm",
]);

// FIX: Replaced the broad audio/* allowlist with an explicit list of supported MIME types so the server accepts the same formats the UI advertises.

function isSupportedAudio(file) {
  const mime = typeof file?.mimetype === "string" ? file.mimetype.toLowerCase() : "";
  const extension = path.extname(file?.originalname || "").toLowerCase();

  return ALLOWED_MIME_TYPES.has(mime) || ALLOWED_EXTENSIONS.has(extension);
}

function hasSupportedSignature(file) {
  const buffer = file?.buffer;

  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return false;
  }

  const mime = typeof file?.mimetype === "string" ? file.mimetype.toLowerCase() : "";
  const extension = path.extname(file?.originalname || "").toLowerCase();

  const isWav = buffer.subarray(0, 4).toString("ascii") === "RIFF"
    && buffer.subarray(8, 12).toString("ascii") === "WAVE";
  const hasId3Header = buffer.subarray(0, 3).toString("ascii") === "ID3";
  const hasFrameSync = buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
  const isMp3 = hasId3Header || hasFrameSync;

  if (extension === ".wav" || extension === ".bwf" || mime.includes("wav") || mime.includes("bwf")) {
    return isWav;
  }

  if (extension === ".mp3" || extension === ".mpeg" || mime.includes("mp3") || mime.includes("mpeg")) {
    return isMp3;
  }

  if (extension === ".pcm" || mime.includes("pcm") || mime === "audio/l16") {
    // Raw PCM has no container header, so extension/MIME checks are the only option.
    return true;
  }

  // FIX: Files without a recognized extension (for example, a browser-provided audio/mpeg blob) are accepted when their header is a real WAV or MP3.
  return isWav || isMp3;
}

module.exports = { MAX_FILE_SIZE, ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, isSupportedAudio, hasSupportedSignature };

// FIX: Added content signature checks so a spoofed extension/MIME cannot pass arbitrary bytes through as WAV or MP3.
// FIX: Centralized the 25 MB limit and audio-type rules so Multer and the controller cannot drift apart.
