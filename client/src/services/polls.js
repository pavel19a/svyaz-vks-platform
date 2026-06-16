import api from './api';

export const pollService = {
    async createPoll(meetingId, data) {
        const response = await api.post(`/polls/meeting/${meetingId}`, data);
        return response.data;
    },

    async getMeetingPolls(meetingId) {
        const response = await api.get(`/polls/meeting/${meetingId}`);
        return response.data;
    },

    async vote(pollId, optionId) {
        const response = await api.post(`/polls/${pollId}/vote`, { optionId });
        return response.data;
    },

    async closePoll(pollId) {
        const response = await api.put(`/polls/${pollId}/close`);
        return response.data;
    },

    async getResults(pollId) {
        const response = await api.get(`/polls/${pollId}/results`);
        return response.data;
    }
};