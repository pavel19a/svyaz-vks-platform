<JitsiMeeting
  domain={process.env.REACT_APP_JITSI_DOMAIN || 'meet.jit.si'}
  roomName={meeting.room_name}
  userInfo={{ displayName: user.name }}
  configOverwrite={{
    startWithAudioMuted: false,
    startWithVideoMuted: false,

    localRecording: {
      disable: false,
      notifyAllParticipants: true
    },

    recordings: {
      recordAudioAndVideo: true,
      suggestRecording: true,
      showPrejoinWarning: true
    }
  }}
  interfaceConfigOverwrite={{
    TOOLBAR_BUTTONS: [
      'microphone',
      'camera',
      'closedcaptions',
      'desktop',
      'fullscreen',
      'fodeviceselection',
      'hangup',
      'profile',
      'chat',
      'recording',
      'livestreaming',
      'etherpad',
      'sharedvideo',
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
    ]
  }}
  getIFrameRef={(iframeRef) => {
    iframeRef.style.height = '100%';
    iframeRef.style.width = '100%';
  }}
/>