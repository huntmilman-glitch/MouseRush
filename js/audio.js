export function createSound(onFailure) {
  let context,
    output,
    buffer,
    loading,
    enabled = false;
  const active = new Set();
  function silence() {
    for (const source of active) {
      try {
        source.stop();
      } catch {}
    }
    active.clear();
  }
  async function setEnabled(value) {
    enabled = value;
    if (!value) {
      silence();
      if (output && context) output.gain.setValueAtTime(0, context.currentTime);
      return;
    }
    try {
      if (!context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) throw new Error("Web Audio unavailable");
        context = new Audio();
        output = context.createGain();
        output.gain.value = 0;
        output.connect(context.destination);
      }
      if (context.state !== "running") await context.resume();
      if (!buffer) {
        loading ??= fetch(new URL("../assets/pop.mp3", import.meta.url))
          .then((response) => {
            if (!response.ok) throw new Error("Audio unavailable");
            return response.arrayBuffer();
          })
          .then((bytes) => context.decodeAudioData(bytes))
          .then((decoded) => {
            buffer = decoded;
          })
          .finally(() => {
            loading = undefined;
          });
        await loading;
      }
      output.gain.setValueAtTime(enabled ? 0.55 : 0, context.currentTime);
    } catch {
      if (enabled) {
        enabled = false;
        onFailure();
      }
    }
  }
  function play() {
    if (!enabled || !buffer || context?.state !== "running") return;
    silence();
    const t = context.currentTime;
    const source = context.createBufferSource(),
      gain = context.createGain();
    source.buffer = buffer;
    gain.gain.value = 1;
    source.connect(gain);
    gain.connect(output);
    active.add(source);
    source.onended = () => {
      active.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start(t);
  }
  return { setEnabled, play, silence };
}
