const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
    startRecording,
    stopRecording
} = require('../controllers/recordingController');

router.use(protect);

router.post('/start', startRecording);
router.post('/stop', stopRecording);

module.exports = router;