const jwt = require('jsonwebtoken');
const { sequelize } = require('../config/database');

exports.protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization?.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) {
            return res.status(401).json({ success: false, message: 'Не авторизован' });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
        const User = sequelize.models.User;
        if (!User) {
            return res.status(500).json({ success: false, message: 'Модель не загружена' });
        }
        const user = await User.findByPk(decoded.id, { attributes: { exclude: ['password'] } });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Пользователь не найден' });
        }
        req.user = user;
        next();
    } catch (error) {
        console.error('Auth error:', error);
        return res.status(401).json({ success: false, message: 'Не авторизован' });
    }
};

exports.authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ success: false, message: 'Недостаточно прав' });
        }
        next();
    };
};