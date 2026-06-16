const socketIO = require('socket.io');
const Poll = require('../models/Poll');
const Meeting = require('../models/Meeting');
const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

let io;

module.exports = {
    init: (server) => {
        io = socketIO(server, {
            cors: {
                origin: process.env.CLIENT_URL || 'http://localhost:3000',
                methods: ['GET', 'POST'],
                credentials: true
            }
        });

        // Middleware для аутентификации через сокеты
        io.use(async (socket, next) => {
            try {
                const token = socket.handshake.auth.token;
                if (!token) {
                    return next(new Error('Authentication error'));
                }

                const decoded = jwt.verify(token, authConfig.jwtSecret);
                socket.userId = decoded.id;
                next();
            } catch (err) {
                next(new Error('Authentication error'));
            }
        });

        io.on('connection', (socket) => {
            console.log(`User ${socket.userId} connected`);

            // Присоединение к комнате встречи
            socket.on('join-meeting', async (meetingId) => {
                try {
                    // Проверяем, есть ли пользователь в этой встрече
                    const meeting = await Meeting.findOne({
                        _id: meetingId,
                        'participants.user': socket.userId
                    });

                    if (meeting) {
                        socket.join(`meeting:${meetingId}`);
                        socket.meetingId = meetingId;
                        console.log(`User ${socket.userId} joined meeting ${meetingId}`);
                        
                        // Уведомляем других участников
                        socket.to(`meeting:${meetingId}`).emit('user-joined', {
                            userId: socket.userId,
                            meetingId
                        });
                    }
                } catch (error) {
                    console.error('Join meeting error:', error);
                }
            });

            // Обработка сообщений чата с @poll
            socket.on('chat-message', async (data) => {
                try {
                    const { meetingId, message } = data;
                    
                    // Проверяем, содержит ли сообщение @poll
                    if (message.text && message.text.startsWith('@poll')) {
                        // Создаем опрос из сообщения
                        const pollData = parsePollMessage(message.text);
                        
                        if (pollData) {
                            const poll = await Poll.create({
                                meeting: meetingId,
                                createdBy: socket.userId,
                                question: pollData.question,
                                options: pollData.options.map(opt => ({ text: opt, votes: [] })),
                                type: pollData.type || 'single'
                            });

                            // Отправляем опрос всем в комнате
                            io.to(`meeting:${meetingId}`).emit('new-poll', {
                                pollId: poll._id,
                                question: poll.question,
                                options: poll.options.map(opt => ({
                                    text: opt.text,
                                    id: opt._id
                                }))
                            });
                        }
                    } else {
                        // Обычное сообщение - просто пересылаем
                        io.to(`meeting:${meetingId}`).emit('new-message', {
                            ...message,
                            userId: socket.userId,
                            timestamp: new Date()
                        });
                    }
                } catch (error) {
                    console.error('Chat message error:', error);
                }
            });

            // Обработка голосования
            socket.on('poll-vote', async (data) => {
                try {
                    const { pollId, optionId } = data;
                    
                    const poll = await Poll.findById(pollId);
                    if (!poll || poll.status !== 'active') {
                        return;
                    }

                    // Находим опцию
                    const option = poll.options.id(optionId);
                    if (!option) {
                        return;
                    }

                    // Для single choice - удаляем предыдущие голоса пользователя
                    if (poll.type === 'single') {
                        poll.options.forEach(opt => {
                            opt.votes = opt.votes.filter(v => 
                                v.user.toString() !== socket.userId
                            );
                        });
                    }

                    // Добавляем новый голос
                    option.votes.push({
                        user: socket.userId,
                        votedAt: new Date()
                    });

                    await poll.calculateVotes();

                    // Отправляем обновленные результаты
                    if (!poll.isAnonymous) {
                        io.to(`meeting:${poll.meeting}`).emit('poll-update', {
                            pollId: poll._id,
                            options: poll.options.map(opt => ({
                                id: opt._id,
                                voteCount: opt.voteCount
                            }))
                        });
                    }
                } catch (error) {
                    console.error('Poll vote error:', error);
                }
            });

            // Покидание встречи
            socket.on('leave-meeting', () => {
                if (socket.meetingId) {
                    socket.leave(`meeting:${socket.meetingId}`);
                    socket.to(`meeting:${socket.meetingId}`).emit('user-left', {
                        userId: socket.userId,
                        meetingId: socket.meetingId
                    });
                    delete socket.meetingId;
                }
            });

            // Отключение
            socket.on('disconnect', () => {
                if (socket.meetingId) {
                    socket.to(`meeting:${socket.meetingId}`).emit('user-left', {
                        userId: socket.userId,
                        meetingId: socket.meetingId
                    });
                }
                console.log(`User ${socket.userId} disconnected`);
            });
        });

        return io;
    },
    getIO: () => {
        if (!io) {
            throw new Error('Socket.io not initialized');
        }
        return io;
    }
};

// Вспомогательная функция для парсинга @poll сообщений
function parsePollMessage(message) {
    // Формат: @poll Вопрос? Вариант1, Вариант2, Вариант3
    const match = message.match(/@poll\s+(.+?)\?(.+)/);
    
    if (match) {
        const question = match[1].trim() + '?';
        const options = match[2].split(',').map(opt => opt.trim());
        
        return {
            question,
            options,
            type: 'single' // по умолчанию
        };
    }
    return null;
}