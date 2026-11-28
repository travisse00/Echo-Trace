const express = require('express')
const { uploadAudio, checkStatus } = require('../controllers/uploadAudio');
const upload = require('../utilities/multer');

const router = express.Router()


router.post("/uploadAudio", upload.single("audio"), uploadAudio)
router.get("/transcriptionStatus/:id", checkStatus)

module.exports = router;
