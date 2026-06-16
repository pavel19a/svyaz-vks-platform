const { sequelize } = require('../config/database');
const User = require('./User');
const Meeting = require('./Meeting');
const Poll = require('./Poll');
const Participant = require('./Participant');
const Vote = require('./Vote');

// Устанавливаем связи
User.hasMany(Meeting, { foreignKey: 'teacherId', as: 'createdMeetings' });
Meeting.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

User.belongsToMany(Meeting, {
    through: Participant,
    foreignKey: 'userId',
    otherKey: 'meetingId',
    as: 'participatedMeetings'
});
Meeting.belongsToMany(User, {
    through: Participant,
    foreignKey: 'meetingId',
    otherKey: 'userId',
    as: 'participants'
});

Meeting.hasMany(Poll, { foreignKey: 'meetingId', as: 'polls' });
Poll.belongsTo(Meeting, { foreignKey: 'meetingId' });

User.hasMany(Poll, { foreignKey: 'createdBy', as: 'createdPolls' });
Poll.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

User.belongsToMany(Poll, {
    through: Vote,
    foreignKey: 'userId',
    otherKey: 'pollId',
    as: 'votedPolls'
});
Poll.belongsToMany(User, {
    through: Vote,
    foreignKey: 'pollId',
    otherKey: 'userId',
    as: 'voters'
});

module.exports = { User, Meeting, Poll, Participant, Vote };