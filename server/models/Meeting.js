const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Meeting = sequelize.define('Meeting', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: DataTypes.TEXT,
    teacherId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'teacher_id',  // Явное соответствие колонке в БД
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    roomName: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        field: 'room_name'
    },
    inviteLink: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'invite_link'
    },
    roomPassword: {
        type: DataTypes.STRING,
        field: 'room_password'
    },
    startTime: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'start_time'
    },
    duration: {
        type: DataTypes.INTEGER,
        defaultValue: 60
    },
    endTime: {
        type: DataTypes.DATE,
        field: 'end_time'
    },
    status: {
        type: DataTypes.ENUM('scheduled', 'active', 'ended', 'cancelled'),
        defaultValue: 'scheduled'
    },
    settings: {
        type: DataTypes.JSONB,
        defaultValue: {}
    }
}, {
    tableName: 'Meetings',
    timestamps: true,
    underscored: true
});

module.exports = Meeting;