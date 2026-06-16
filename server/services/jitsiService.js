const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');
const config = require('../config/jitsi');

class JitsiService {
    /**
     * Генерирует уникальное имя комнаты
     */
    generateRoomName(prefix = 'meeting') {
        return `${prefix}-${uuidv4()}`;
    }

    /**
     * Создает ссылку для приглашения
     */
    generateInviteLink(roomName, password = null) {
        let url = `https://${config.jitsiDomain}/${roomName}`;
        if (password) {
            url += `#config.roomPassword=${password}`;
        }
        return url;
    }

    /**
     * Генерирует JWT токен для Jitsi (если нужна авторизация)
     */
    generateToken(user, roomName, isModerator = false) {
        const payload = {
            context: {
                user: {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    avatar: user.avatar,
                    moderator: isModerator || user.role === 'teacher'
                },
                features: {
                    recording: isModerator, // только модераторы могут записывать
                    livestreaming: false,
                    transcription: false
                }
            },
            aud: 'jitsi',
            iss: config.jwtAppId,
            sub: config.jitsiDomain,
            room: roomName,
            exp: Math.floor(Date.now() / 1000) + 24 * 3600 // 24 часа
        };

        return jwt.sign(payload, config.jwtSecret);
    }

    /**
     * Получает конфигурацию для Jitsi iframe
     */
    getJitsiConfig(user, meeting, jwtToken = null) {
        const isTeacher = user.role === 'teacher' || meeting.teacher.toString() === user._id.toString();
        
        return {
            roomName: meeting.roomName,
            width: '100%',
            height: '100%',
            parentNode: document.querySelector('#jitsi-container'),
            configOverwrite: {
                startWithAudioMuted: meeting.settings.muteOnStart,
                startWithVideoMuted: meeting.settings.videoOnStart,
                constraints: config.constraints,
                disableSimulcast: false,
                enableTalkWhileMuted: false,
                prejoinPageEnabled: true,
                toolbarButtons: [
                    'microphone', 'camera', 'closedcaptions', 'desktop',
                    'fullscreen', 'fodeviceselection', 'hangup',
                    'profile', 'chat', 'recording', 'etherpad',
                    'sharedvideo', 'settings', 'raisehand',
                    'videoquality', 'filmstrip', 'invite',
                    'feedback', 'stats', 'shortcuts',
                    'tileview', 'videobackgroundblur',
                    'download', 'help', 'mute-everyone',
                    'security'
                ],
                ...(isTeacher && {
                    // Дополнительные кнопки для учителя
                    toolbarButtons: [
                        'microphone', 'camera', 'closedcaptions', 'desktop',
                        'fullscreen', 'hangup', 'profile', 'chat',
                        'recording', 'settings', 'raisehand',
                        'videoquality', 'filmstrip', 'invite',
                        'tileview', 'mute-everyone', 'security',
                        'participants-pane'
                    ]
                })
            },
            interfaceConfigOverwrite: {
                SHOW_JITSI_WATERMARK: false,
                SHOW_WATERMARK_FOR_GUESTS: false,
                DEFAULT_BACKGROUND: '#f0f0f0',
                TOOLBAR_BUTTONS: [
                    'microphone', 'camera', 'closedcaptions', 'desktop',
                    'fullscreen', 'fodeviceselection', 'hangup',
                    'profile', 'chat', 'recording', 'etherpad',
                    'sharedvideo', 'settings', 'raisehand',
                    'videoquality', 'filmstrip', 'invite',
                    'feedback', 'stats', 'shortcuts',
                    'tileview', 'videobackgroundblur',
                    'download', 'help', 'mute-everyone',
                    'security'
                ],
                RECENT_LIST_ENABLED: false,
                HIDE_INVITE_MORE_HEADER: true
            },
            jwt: jwtToken,
            userInfo: {
                displayName: user.name,
                email: user.email
            }
        };
    }

    /**
     * Уведомляет JVB о начале записи (через API)
     */
    async startRecording(roomName) {
        if (!config.recording.enabled) {
            throw new Error('Recording is disabled');
        }

        try {
            // Здесь будет вызов API Jibri
            const response = await fetch(`${config.recording.jibriUrl}/start`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ room: roomName })
            });

            return await response.json();
        } catch (error) {
            console.error('Failed to start recording:', error);
            throw error;
        }
    }

    /**
     * Останавливает запись
     */
    async stopRecording(roomName) {
        // Аналогично startRecording
    }
}

module.exports = new JitsiService();