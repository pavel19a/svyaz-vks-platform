const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const http = require('http');

dotenv.config();

const { connectDB } = require('./config/database');

// Импортируем модели
require('./models/User');
require('./models/Meeting');
require('./models/Poll');
require('./models/Participant');
require('./models/Vote');

// Импортируем модели, чтобы они зарегистрировались в sequelize
require('./models/index');

// Маршруты
const authRoutes = require('./routes/authRoutes');
const meetingRoutes = require('./routes/meetingRoutes');
const pollRoutes = require('./routes/pollRoutes');

const app = express();
const server = http.createServer(app);

// Разрешённые адреса frontend-приложения
const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:3000',
    'http://localhost:3001',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:3001'
].filter(Boolean);

const corsOptions = {
    origin: function (origin, callback) {
        // Разрешаем запросы без origin, например Postman или серверные запросы
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error(`CORS: origin ${origin} is not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

// CORS должен быть первым middleware
app.use(cors(corsOptions));

// Обработка preflight-запросов
app.options(/.*/, cors(corsOptions));

// Helmet после CORS
app.use(helmet({ contentSecurityPolicy: false }));

app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/polls', pollRoutes);

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Svyaz API is running',
        timestamp: new Date()
    });
});

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        server.listen(PORT, () => {
            console.log(`🚀 Сервер запущен на порту ${PORT}`);
            console.log(`✅ Разрешённые CORS origins: ${allowedOrigins.join(', ')}`);
        });
    })
    .catch((error) => {
        console.error('❌ Ошибка подключения к базе данных:', error);
        process.exit(1);
    });