(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});

  var SpeechRecognition = global.SpeechRecognition || global.webkitSpeechRecognition || null;
  var recognition = null;
  var listening = false;

  Shruti.Speech = {
    isRecognitionSupported: function () {
      return Boolean(SpeechRecognition);
    },
    isSynthesisSupported: function () {
      return "speechSynthesis" in global;
    },
    isListening: function () {
      return listening;
    },
    speak: function (text, options) {
      if (!text || !("speechSynthesis" in global)) return;
      var opts = options || {};
      if (opts.muted) return;

      try {
        global.speechSynthesis.cancel();
        var utterance = new global.SpeechSynthesisUtterance(text);
        var lang = opts.lang || "en-IN";
        utterance.lang = lang;
        utterance.rate = opts.slowVoice ? 0.8 : 0.96;
        utterance.pitch = 1.0;

        var voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        if (voices.length > 0) {
          var exact = voices.find(function (v) { return v.lang === lang; });
          var prefix = voices.find(function (v) { return v.lang.toLowerCase().indexOf(lang.slice(0, 2).toLowerCase()) === 0; });
          if (exact || prefix) utterance.voice = exact || prefix;
        }
        global.speechSynthesis.speak(utterance);
      } catch (err) {
        // Graceful no-op if browser blocks autoplay speech
      }
    },
    stopSpeaking: function () {
      if ("speechSynthesis" in global) {
        global.speechSynthesis.cancel();
      }
    },
    startListening: function (lang, callbacks) {
      var cb = callbacks || {};
      if (!SpeechRecognition) {
        if (cb.onUnsupported) cb.onUnsupported();
        return false;
      }

      if (listening && recognition) {
        recognition.stop();
        return false;
      }

      recognition = new SpeechRecognition();
      recognition.lang = lang || "en-IN";
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      listening = true;
      if (cb.onStart) cb.onStart();

      recognition.onresult = function (event) {
        var transcript = "";
        var isFinal = false;
        for (var i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
          if (event.results[i].isFinal) isFinal = true;
        }
        if (cb.onResult) cb.onResult(transcript.trim(), isFinal);
      };

      recognition.onerror = function (event) {
        listening = false;
        if (cb.onError) cb.onError(event.error || "speech-error");
      };

      recognition.onend = function () {
        listening = false;
        if (cb.onEnd) cb.onEnd();
      };

      try {
        recognition.start();
        return true;
      } catch (err) {
        listening = false;
        if (cb.onError) cb.onError("mic-start-failed");
        return false;
      }
    },
    stopListening: function () {
      if (recognition && listening) {
        recognition.stop();
      }
      listening = false;
    }
  };
})(window);
