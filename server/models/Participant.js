const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Participant = sequelize.define('Participant', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    meetingId: {
        type: DataTypes.UUID,
        allowNull: false
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false
    },
    joinedAt: DataTypes.DATE,
    leftAt: DataTypes.DATE,
    duration: DataTypes.INTEGER
}, {
    tableName: 'Participants',
    timestamps: true,
    underscored: true,
    sync: false, // ОТКЛЮЧАЕМ АВТОСИНХРОНИЗАЦИЮ
    indexes: [] // Убираем индексы из модели
});

module.exports = Participant;