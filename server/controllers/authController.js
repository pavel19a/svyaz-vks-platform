const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Генерация JWT токена
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '30d'
    });
};

// @desc    Регистрация
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        console.log('📝 Register request body:', req.body);

        const { name, email, password, role } = req.body;

        // Проверяем, существует ли пользователь
        const existingUser = await User.findOne({ 
            where: { email }
        });
        
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Пользователь с таким email уже существует'
            });
        }

        // Хешируем пароль
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Создаем пользователя
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'student'
        });

        console.log('User created:', user.id);

        const token = generateToken(user.id);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка при регистрации: ' + error.message
        });
    }
};

// @desc    Вход в систему
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        console.log('Login attempt:', { email });

        // Ищем пользователя по email
        const user = await User.findOne({ 
            where: { email }
        });
        
        if (!user) {
            console.log('User not found');
            return res.status(401).json({
                success: false,
                message: 'Неверный email или пароль'
            });
        }

        console.log('User found:', user.id);

        // Проверяем пароль
        const isMatch = await bcrypt.compare(password, user.password);
        
        if (!isMatch) {
            console.log('Password mismatch');
            return res.status(401).json({
                success: false,
                message: 'Неверный email или пароль'
            });
        }

        console.log('Password match');

        // Обновляем время последнего входа
        await user.update({ lastLogin: new Date() });

        const token = generateToken(user.id);

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка при входе: ' + error.message
        });
    }
};

// @desc    Получить данные текущего пользователя
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });
        
        res.json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Get me error:', error);
        res.status(500).json({
            success: false,
            message: 'Ошибка при получении данных'
        });
    }
};

// @desc    Выход из системы
// @route   POST /api/auth/logout
// @access  Private
exports.logout = (req, res) => {
    res.json({
        success: true,
        message: 'Выход выполнен'
    });
};