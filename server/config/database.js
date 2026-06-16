const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME || 'svyaz',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'postgres',
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false,
        define: { timestamps: true, underscored: true }
    }
);

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ PostgreSQL подключен успешно');
        // Импорт моделей и связей вынесен в models/index.js, который будет вызван позже
        console.log('🚀 Сервер готов к работе');
        return sequelize;
    } catch (error) {
        console.error('❌ Ошибка подключения к PostgreSQL:', error.message);
        process.exit(1);
    }
};

module.exports = { sequelize, connectDB };