const { v4: uuidv4 } = require('uuid');
const Meeting = require('../models/Meeting');

// @desc    Создать встречу
// @route   POST /api/meetings
// @access  Private
exports.createMeeting = async (req, res) => {
    try {
        const { title, description, duration, settings } = req.body;

        const jitsiDomain = process.env.JITSI_DOMAIN || 'meet.jit.si';
        const roomName = `meeting-${uuidv4()}`;
        const inviteLink = `https://${jitsiDomain}/${roomName}`;

        const meeting = await Meeting.create({
            title,
            description,
            teacherId: req.user.id,
            roomName,
            inviteLink,
            duration: duration || 60,
            settings: settings || {},
            status: 'scheduled'
        });

        res.status(201).json({
            success: true,
            meeting
        });
    } catch (error) {
        console.error('Create meeting error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Получить список встреч
// @route   GET /api/meetings
// @access  Private
exports.getMeetings = async (req, res) => {
    try {
        let meetings;

        if (req.user.role === 'teacher') {
            // Преподаватель видит только свои созданные встречи
            meetings = await Meeting.findAll({
                where: {
                    teacherId: req.user.id
                },
                order: [['createdAt', 'DESC']]
            });
        } else {
            // Студент видит все доступные встречи
            meetings = await Meeting.findAll({
                order: [['createdAt', 'DESC']]
            });
        }

        res.json({
            success: true,
            meetings
        });
    } catch (error) {
        console.error('Get meetings error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Получить встречу по ID
// @route   GET /api/meetings/:id
// @access  Private
exports.getMeetingById = async (req, res) => {
    try {
        const meeting = await Meeting.findByPk(req.params.id);

        if (!meeting) {
            return res.status(404).json({
                success: false,
                message: 'Встреча не найдена'
            });
        }

        res.json({
            success: true,
            meeting
        });
    } catch (error) {
        console.error('Get meeting error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Обновить встречу
// @route   PUT /api/meetings/:id
// @access  Private
exports.updateMeeting = async (req, res) => {
    try {
        const meeting = await Meeting.findByPk(req.params.id);

        if (!meeting) {
            return res.status(404).json({
                success: false,
                message: 'Встреча не найдена'
            });
        }

        if (meeting.teacherId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Нет прав'
            });
        }

        await meeting.update(req.body);

        res.json({
            success: true,
            meeting
        });
    } catch (error) {
        console.error('Update meeting error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Удалить встречу
// @route   DELETE /api/meetings/:id
// @access  Private
exports.deleteMeeting = async (req, res) => {
    try {
        const meeting = await Meeting.findByPk(req.params.id);

        if (!meeting) {
            return res.status(404).json({
                success: false,
                message: 'Встреча не найдена'
            });
        }

        if (meeting.teacherId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Нет прав'
            });
        }

        await meeting.destroy();

        res.json({
            success: true,
            message: 'Встреча удалена'
        });
    } catch (error) {
        console.error('Delete meeting error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Присоединиться к встрече
// @route   POST /api/meetings/:id/join
// @access  Private
exports.joinMeeting = async (req, res) => {
    try {
        const meeting = await Meeting.findByPk(req.params.id);

        if (!meeting) {
            return res.status(404).json({
                success: false,
                message: 'Встреча не найдена'
            });
        }

        res.json({
            success: true,
            message: 'Присоединение к встрече',
            roomName: meeting.roomName,
            meeting
        });
    } catch (error) {
        console.error('Join meeting error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// @desc    Завершить встречу
// @route   POST /api/meetings/:id/end
// @access  Private
exports.endMeeting = async (req, res) => {
    try {
        const meeting = await Meeting.findByPk(req.params.id);

        if (!meeting) {
            return res.status(404).json({
                success: false,
                message: 'Встреча не найдена'
            });
        }

        if (meeting.teacherId !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Только создатель может завершить встречу'
            });
        }

        await meeting.update({
            status: 'ended',
            endTime: new Date()
        });

        res.json({
            success: true,
            message: 'Встреча завершена',
            meeting
        });
    } catch (error) {
        console.error('End meeting error:', error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};