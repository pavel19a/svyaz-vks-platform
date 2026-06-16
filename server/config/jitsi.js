module.exports = {
    // Основной домен Jitsi Meet
    jitsiDomain: process.env.JITSI_DOMAIN || 'meet.yourdomain.com',
    
    // Конфигурация для Jitsi кластера
    jvbServers: (process.env.JVB_SERVERS || 'jvb1.yourdomain.com,jvb2.yourdomain.com').split(','),
    
    // Настройки для JWT аутентификации (опционально)
    jwtSecret: process.env.JWT_SECRET || 'your-jwt-secret',
    jwtAppId: process.env.JWT_APP_ID || 'jitsi_app',
    
    // Настройки качества видео
    constraints: {
        maxBitrate: parseInt(process.env.MAX_BITRATE) || 1500000, // 1.5 Mbps
        startBitrate: parseInt(process.env.START_BITRATE) || 500000, // 0.5 Mbps
        lastN: parseInt(process.env.LAST_N) || 3, // Получать видео только от 3 активных
    },
    
    // Настройки для записи (Jibri)
    recording: {
        enabled: process.env.RECORDING_ENABLED === 'true',
        jibriUrl: process.env.JIBRI_URL || 'http://jibri.yourdomain.com:2222',
        recordingsPath: process.env.RECORDINGS_PATH || '/recordings',
    }
};