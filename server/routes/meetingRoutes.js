const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    createMeeting,
    getMeetings,
    getMeetingById,
    updateMeeting,
    deleteMeeting,
    joinMeeting,
    endMeeting
} = require('../controllers/meetingController');

// Все маршруты требуют аутентификации
router.use(protect);

// Маршруты
router.post('/', authorize('teacher'), createMeeting);
router.get('/', getMeetings);
router.get('/:id', getMeetingById);
router.put('/:id', authorize('teacher'), updateMeeting);
router.delete('/:id', authorize('teacher'), deleteMeeting);
router.post('/:id/join', joinMeeting);
router.post('/:id/end', authorize('teacher'), endMeeting);

module.exports = router;