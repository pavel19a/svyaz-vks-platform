const Poll = require('../models/Poll');
const Meeting = require('../models/Meeting');

// @desc    Создать опрос
// @route   POST /api/polls/meeting/:meetingId
// @access  Private (только учитель)
exports.createPoll = async (req, res) => {
    try {
        const { meetingId } = req.params;
        const { question, options, type, isAnonymous, showResults } = req.body;

        const meeting = await Meeting.findByPk(meetingId);
        if (!meeting) {
            return res.status(404).json({ success: false, message: 'Встреча не найдена' });
        }
        // Проверка прав: только преподаватель или создатель встречи
        if (req.user.role !== 'teacher' && meeting.teacherId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Только преподаватель может создавать опросы' });
        }

        const poll = await Poll.create({
            meetingId,
            createdBy: req.user.id,
            question,
            options: options.map(opt => ({ text: opt, votes: [] })),
            type: type || 'single',
            isAnonymous: isAnonymous || false,
            showResults: showResults || 'after_vote'
        });

        res.status(201).json({ success: true, poll });
    } catch (error) {
        console.error('Create poll error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Получить все опросы встречи
// @route   GET /api/polls/meeting/:meetingId
// @access  Private
exports.getMeetingPolls = async (req, res) => {
    try {
        const { meetingId } = req.params;
        const polls = await Poll.findAll({
            where: { meetingId },
            order: [['createdAt', 'DESC']]
        });
        res.json({ success: true, polls });
    } catch (error) {
        console.error('Get polls error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Проголосовать
// @route   POST /api/polls/:pollId/vote
// @access  Private
exports.vote = async (req, res) => {
    try {
        const { pollId } = req.params;
        const { optionId } = req.body;

        const poll = await Poll.findByPk(pollId);
        if (!poll) {
            return res.status(404).json({ success: false, message: 'Опрос не найден' });
        }
        if (poll.status !== 'active') {
            return res.status(400).json({ success: false, message: 'Опрос уже закрыт' });
        }

        const options = poll.options;
        const optionIndex = options.findIndex(opt => opt.id == optionId);
        if (optionIndex === -1) {
            return res.status(404).json({ success: false, message: 'Вариант ответа не найден' });
        }

        // Для single choice убираем предыдущие голоса пользователя
        if (poll.type === 'single') {
            for (let opt of options) {
                opt.votes = opt.votes.filter(v => v.user !== req.user.id);
            }
        } else {
            // Для multiple – проверяем, не голосовал ли уже за этот вариант
            if (options[optionIndex].votes.some(v => v.user === req.user.id)) {
                return res.status(400).json({ success: false, message: 'Вы уже голосовали за этот вариант' });
            }
        }

        // Добавляем голос
        options[optionIndex].votes.push({ user: req.user.id, votedAt: new Date() });
        // Пересчитываем voteCount для каждого варианта (опционально)
        options.forEach(opt => { opt.voteCount = opt.votes.length; });
        poll.options = options;
        await poll.save();

        res.json({ success: true, message: 'Голос учтён' });
    } catch (error) {
        console.error('Vote error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Закрыть опрос
// @route   PUT /api/polls/:pollId/close
// @access  Private (только учитель)
exports.closePoll = async (req, res) => {
    try {
        const { pollId } = req.params;
        const poll = await Poll.findByPk(pollId, { include: ['meeting'] });
        if (!poll) {
            return res.status(404).json({ success: false, message: 'Опрос не найден' });
        }
        // Проверка прав
        if (req.user.role !== 'teacher' && poll.meeting.teacherId !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Только преподаватель может закрыть опрос' });
        }
        poll.status = 'closed';
        poll.closedAt = new Date();
        await poll.save();
        res.json({ success: true, message: 'Опрос закрыт' });
    } catch (error) {
        console.error('Close poll error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Получить результаты опроса
// @route   GET /api/polls/:pollId/results
// @access  Private
exports.getPollResults = async (req, res) => {
    try {
        const { pollId } = req.params;
        const poll = await Poll.findByPk(pollId);
        if (!poll) {
            return res.status(404).json({ success: false, message: 'Опрос не найден' });
        }
        const totalVotes = poll.options.reduce((acc, opt) => acc + (opt.voteCount || opt.votes?.length || 0), 0);
        const results = {
            pollId: poll.id,
            question: poll.question,
            status: poll.status,
            type: poll.type,
            isAnonymous: poll.isAnonymous,
            totalVotes,
            options: poll.options.map(opt => ({
                id: opt.id,
                text: opt.text,
                voteCount: opt.voteCount || opt.votes?.length || 0,
                votes: poll.isAnonymous ? [] : (opt.votes || [])
            }))
        };
        res.json({ success: true, results });
    } catch (error) {
        console.error('Get poll results error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};