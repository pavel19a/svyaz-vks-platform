import api from './api';

export const meetingService = {
    async createMeeting(data) {
        const response = await api.post('/meetings', data);
        return response.data;
    },

    async getMeetings() {
        const response = await api.get('/meetings');
        return response.data;
    },

    async getMeeting(id) {
        const response = await api.get(`/meetings/${id}`);
        return response.data;
    },

    async joinMeeting(id) {
        const response = await api.post(`/meetings/${id}/join`);
        return response.data;
    },

    async endMeeting(id) {
        const response = await api.post(`/meetings/${id}/end`);
        return response.data;
    },

    async deleteMeeting(id) {
        const response = await api.delete(`/meetings/${id}`);
        return response.data;
    }
};