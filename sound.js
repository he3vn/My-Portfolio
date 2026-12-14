(function () {
  var FILES = {
    ambient: ["./assets/sounds/ambient.m4a", "./assets/sounds/ambient.ogg"],
    click: ["./assets/sounds/click.m4a", "./assets/sounds/click.ogg"],
    close: ["./assets/sounds/close.m4a", "./assets/sounds/close.ogg"],
    hover: ["./assets/sounds/hover.m4a", "./assets/sounds/hover.ogg"],
    longclick: ["./assets/sounds/longclick.m4a", "./assets/sounds/longclick.ogg"],
    switch: ["./assets/sounds/switch.m4a", "./assets/sounds/switch.ogg"]
  };

  var enabled = false;
  var ctx = null;
  var mediaOk = false;
  var clips = {};
  var ambient = null;

  function supports(type) {
    if (typeof Audio === "undefined") {
      return false;
    }
    try {
      var answer = new Audio().canPlayType(type);
      return answer === "probably" || answer === "maybe";
    } catch (err) {
      return false;
    }
  }

  var m4aOk = supports('audio/mp4; codecs="mp4a.40.2"') || supports("audio/mp4") || supports("audio/aac");
  var oggOk = supports('audio/ogg; codecs="vorbis"') || supports("audio/ogg");

  if (m4aOk || oggOk) {
    try {
      for (var name in FILES) {
        var src = m4aOk ? FILES[name][0] : FILES[name][1];
        if (!src) {
          continue;
        }
        var audio = new Audio(src);
        if (name === "ambient") {
          audio.preload = "auto";
          audio.loop = true;
          audio.volume = 0.2;
          ambient = audio;
        } else {
          audio.preload = "none";
          audio.volume = name === "hover" ? 0.32 : 0.5;
          clips[name] = audio;
        }
      }
      mediaOk = Boolean(ambient) && Object.keys(clips).length === Object.keys(FILES).length;
    } catch (err) {
      mediaOk = false;
    }
  }

  function beep(from, to, duration, volume) {
    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }
    if (!ctx) {
      ctx = new AudioContextClass();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    try {
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();

      osc.frequency.setValueAtTime(from, now);
      osc.frequency.exponentialRampToValueAtTime(to, now + duration);

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.onended = function () {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch (err) {}
      };

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (err) {
      return;
    }
  }

  window.enableSound = function (on) {
    enabled = Boolean(on);
    if (enabled) {
      window.playSound("longclick");
      if (ambient && mediaOk) {
        ambient.play().catch(function () {});
      }
    } else if (ambient) {
      ambient.pause();
      ambient.currentTime = 0;
    }
  };

  window.playSound = function (kind) {
    if (!enabled) {
      return;
    }

    var clip = clips[kind] || clips.click;
    if (clip && mediaOk) {
      clip.currentTime = 0;
      clip.play().catch(function () {
        beep(380, 290, 0.07, 0.04);
      });
      return;
    }

    if (kind === "hover") {
      beep(540, 720, 0.05, 0.025);
    } else if (kind === "longclick" || kind === "switch") {
      beep(260, 140, 0.14, 0.05);
    } else {
      beep(380, 290, 0.07, 0.04);
    }
  };
})();
