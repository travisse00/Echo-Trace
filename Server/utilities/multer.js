const multer = require('multer')
const { MAX_FILE_SIZE, isSupportedAudio } = require('./audioValidation')

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
    },
    fileFilter: (req, file, cb) => {
        if (!isSupportedAudio(file)) {
            const error = new Error("Only MP3, MPEG, WAV, BWF, or PCM audio files are allowed.");
            error.status = 400;
            return cb(error);
        }

        cb(null, true);
    },
})

module.exports = upload

// FIX: Added a size limit and file-type filter during upload so oversized/invalid files are rejected before memory usage grows.
