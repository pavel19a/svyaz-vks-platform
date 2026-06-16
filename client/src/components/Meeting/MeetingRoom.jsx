import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { meetingService } from '../../services/meetings';
import { Box, Typography } from '@mui/material';

const MeetingRoom = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [meeting, setMeeting] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const mediaRecorderRef = useRef(null);
    const recordedChunksRef = useRef([]);
    const recordingStreamRef = useRef(null);
    const isRecordingRef = useRef(false);

    useEffect(() => {
        const loadMeeting = async () => {
            try {
                const data = await meetingService.getMeeting(id);
                setMeeting(data.meeting);
            } catch (err) {
                console.error('Error loading meeting:', err);
                setError('Не удалось загрузить данные о встрече. Возможно, вы не имеете к ней доступа.');
            } finally {
                setLoading(false);
            }
        };

        loadMeeting();

        return () => {
            stopTracks();
        };
    }, [id]);

    const stopTracks = () => {
        if (recordingStreamRef.current) {
            recordingStreamRef.current.getTracks().forEach((track) => track.stop());
            recordingStreamRef.current = null;
        }
    };

    const getSupportedMimeType = () => {
        const types = [
            'video/webm;codecs=vp9,opus',
            'video/webm;codecs=vp8,opus',
            'video/webm'
        ];

        return types.find((type) => MediaRecorder.isTypeSupported(type)) || '';
    };

    const startLocalRecording = async () => {
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
                alert('Ваш браузер не поддерживает запись экрана.');
                return;
            }

            recordedChunksRef.current = [];

            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: {
                    frameRate: 30
                },
                audio: true
            });

            recordingStreamRef.current = stream;

            const mimeType = getSupportedMimeType();
            const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);

            mediaRecorderRef.current = mediaRecorder;

            mediaRecorder.ondataavailable = (event) => {
                if (event.data && event.data.size > 0) {
                    recordedChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, {
                    type: mimeType || 'video/webm'
                });

                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');

                const safeTitle = meeting?.title
                    ? meeting.title.replace(/[\\/:*?"<>|]/g, '_')
                    : 'meeting';

                const date = new Date().toISOString().replace(/[:.]/g, '-');

                link.href = url;
                link.download = `${safeTitle}_${date}.webm`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                URL.revokeObjectURL(url);
                recordedChunksRef.current = [];
                stopTracks();
                isRecordingRef.current = false;

                alert('Запись встречи сохранена на устройство.');
            };

            const videoTrack = stream.getVideoTracks()[0];

            if (videoTrack) {
                videoTrack.addEventListener('ended', () => {
                    stopLocalRecording();
                });
            }

            mediaRecorder.start(1000);
            isRecordingRef.current = true;

            alert('Запись началась. Для остановки снова нажмите кнопку «Запись встречи» в панели Jitsi.');
        } catch (err) {
            console.error('Ошибка запуска записи:', err);
            isRecordingRef.current = false;
            stopTracks();

            if (err.name !== 'NotAllowedError') {
                alert('Не удалось начать запись встречи. Проверьте разрешения браузера.');
            }
        }
    };

    const stopLocalRecording = () => {
        const recorder = mediaRecorderRef.current;

        if (recorder && recorder.state !== 'inactive') {
            recorder.stop();
        } else {
            stopTracks();
            isRecordingRef.current = false;
        }
    };

    const toggleLocalRecording = () => {
        if (isRecordingRef.current) {
            stopLocalRecording();
        } else {
            startLocalRecording();
        }
    };

    if (loading) {
        return (
            <Typography align="center" sx={{ mt: 4 }}>
                Загрузка встречи...
            </Typography>
        );
    }

    if (error) {
        return (
            <Typography align="center" sx={{ mt: 4, color: 'error.main' }}>
                {error}
            </Typography>
        );
    }

    if (!meeting) {
        return (
            <Typography align="center" sx={{ mt: 4 }}>
                Встреча не найдена
            </Typography>
        );
    }

    const user = JSON.parse(localStorage.getItem('user'));

    const domain = process.env.REACT_APP_JITSI_DOMAIN || 'meet.ffmuc.net';
    const roomName = meeting.roomName;

    const userInfo = {
        displayName: user?.name || 'Участник',
        email: user?.email || ''
    };

    const recordIcon = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="8" fill="#ff3b30"/>
        </svg>
    `)}`;

    const toolbarButtons = [
        'microphone',
        'camera',
        'closedcaptions',
        'desktop',
        'fullscreen',
        'fodeviceselection',
        'hangup',
        'profile',
        'chat',
        'settings',
        'raisehand',
        'videoquality',
        'filmstrip',
        'invite',
        'feedback',
        'stats',
        'shortcuts',
        'tileview',
        'videobackgroundblur',
        'download',
        'help',
        'mute-everyone',
        'security'
    ];

    const configOverwrite = {
        startWithAudioMuted: true,
        startWithVideoMuted: false,
        prejoinPageEnabled: true,
        disableDeepLinking: true,

        toolbarButtons,

        customToolbarButtons: [
            {
                id: 'local-recording',
                text: 'Запись встречи',
                icon: recordIcon
            }
        ]
    };

    const interfaceConfigOverwrite = {
        TOOLBAR_BUTTONS: toolbarButtons,
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        DEFAULT_BACKGROUND: '#1a1a2e'
    };

    const handleApiReady = (externalApi) => {
        console.log('Jitsi API готов');

        externalApi.addEventListener('videoConferenceLeft', () => {
            navigate('/dashboard');
        });

        externalApi.addEventListener('toolbarButtonClicked', (event) => {
            if (event.key === 'local-recording') {
                toggleLocalRecording();
            }
        });
    };

    return (
        <Box sx={{ height: '100vh', width: '100%' }}>
            <JitsiMeeting
                domain={domain}
                roomName={roomName}
                configOverwrite={configOverwrite}
                interfaceConfigOverwrite={interfaceConfigOverwrite}
                userInfo={userInfo}
                onApiReady={handleApiReady}
                getIFrameRef={(iframeRef) => {
                    iframeRef.style.height = '100%';
                    iframeRef.style.width = '100%';
                }}
            />
        </Box>
    );
};

export default MeetingRoom;