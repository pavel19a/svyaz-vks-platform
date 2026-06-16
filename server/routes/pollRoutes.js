const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    createPoll,
    getMeetingPolls,
    vote,
    closePoll,
    getPollResults
} = require('../controllers/pollController');

// Все маршруты требуют аутентификации
router.use(protect);

// Создание опроса (только учитель)
router.post('/meeting/:meetingId', authorize('teacher'), createPoll);

// Получение опросов встречи
router.get('/meeting/:meetingId', getMeetingPolls);

// Голосование
router.post('/:pollId/vote', vote);

// Закрытие опроса (только учитель)
router.put('/:pollId/close', authorize('teacher'), closePoll);

// Получение результатов
router.get('/:pollId/results', getPollResults);

module.exports = router;