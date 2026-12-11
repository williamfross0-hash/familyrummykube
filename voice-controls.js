// Keep the same microphone controls in the room lobby and at the table.
(() => {
  const lobbyVoice = $('btn-voice-lobby');
  const lobbyMute = document.createElement('button');
  lobbyMute.id = 'btn-mute-lobby';
  lobbyMute.type = 'button';
  lobbyMute.addEventListener('click', toggleVoiceMute);
  lobbyVoice.after(lobbyMute);

  const drawVoiceStatus = renderVoiceUI;
  renderVoiceUI = function() {
    drawVoiceStatus();
    const online = Boolean(gameState) && !isOfflineMode;
    const muted = isVoiceActive && isVoiceMuted;
    const voiceLabel = online ? (isVoiceActive ? 'Leave Voice' : 'Join Voice') : 'Voice · online only';
    for (const button of [lobbyVoice, $('btn-voice-hud')]) {
      button.classList.remove('hidden');
      button.textContent = voiceLabel;
      button.disabled = !online;
      button.title = online ? voiceLabel : 'Host or join an online room to use voice chat.';
    }
    const hudMute = $('btn-mute-hud');
    lobbyMute.className = hudMute.className;
    for (const button of [lobbyMute, hudMute]) {
      button.classList.remove('hidden');
      button.disabled = !online || !isVoiceActive;
      button.classList.toggle('opacity-50', button.disabled);
      button.textContent = muted ? 'Unmute' : 'Mute';
      button.title = button.disabled ? 'Join voice to use your microphone controls.' : button.textContent + ' microphone';
    }
  };
  renderVoiceUI();
})();
