const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Vote = sequelize.define('Vote', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    pollId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'poll_id',  // Явное соответствие колонке в БД
        references: {
            model: 'Polls',
            key: 'id'
        }
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',  // Явное соответствие колонке в БД
        references: {
            model: 'Users',
            key: 'id'
        }
    },
    optionIndex: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'option_index'  // Явное соответствие колонке в БД
    },
    votedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'voted_at'  // Явное соответствие колонке в БД
    }
}, {
    tableName: 'Votes',
    timestamps: true,
    underscored: true,  // Преобразует camelCase в snake_case
    indexes: [
        {
            name: 'votes_poll_id_user_id_option_index',
            unique: true,
            fields: ['poll_id', 'user_id', 'option_index']  // Используем snake_case для индекса
        }
    ]
});

module.exports = Vote;