module.exports = {
    jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this',
    jwtExpire: process.env.JWT_EXPIRE || '7d',
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 10,
    
    // Роли пользователей
    roles: {
        TEACHER: 'teacher',
        STUDENT: 'student'
    }
};