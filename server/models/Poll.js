const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Poll = sequelize.define('Poll', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    meetingId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'meeting_id',  // Явное соответствие колонке в БД
        references: {
            model: 'Meetings',
            key: 'id'
        }
    },
    createdBy: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'created_by',  // Явное соответствие колонке в БД
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    question: {
        type: DataTypes.STRING,
        allowNull: false
    },
    options: {
        type: DataTypes.JSONB,
        defaultValue: []
    },
    type: {
        type: DataTypes.ENUM('single', 'multiple'),
        defaultValue: 'single'
    },
    status: {
        type: DataTypes.ENUM('active', 'closed'),
        defaultValue: 'active'
    },
    isAnonymous: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_anonymous'
    },
    showResults: {
        type: DataTypes.ENUM('always', 'after_vote', 'after_close'),
        defaultValue: 'after_vote',
        field: 'show_results'
    },
    startedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'started_at'
    },
    closedAt: {
        type: DataTypes.DATE,
        field: 'closed_at'
    }
}, {
    tableName: 'Polls',
    timestamps: true,
    underscored: true
});

module.exports = Poll;