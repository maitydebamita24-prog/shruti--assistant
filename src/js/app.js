(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});
  var state = Shruti.Storage.load();
  var activeTab = "assistant";

  function el(id) {
    return document.getElementById(id);
  }

  function t(key) {
    return Shruti.I18n.t(state.language, key);
  }

  function saveState() {
    Shruti.Storage.save(state);
  }

  function speakText(text) {
    Shruti.Speech.speak(text, {
      lang: state.language,
      slowVoice: state.settings.slowVoice,
      muted: state.settings.muted
    });
  }

  function setAssistantOutput(heard, reply) {
    if (heard !== null) el("transcript-text").textContent = heard;
    el("assistant-reply").textContent = reply;
    speakText(reply);
  }

  function showToastBanner(message, isEmergency) {
    var banner = el("reminder-banner");
    if (!banner) return;
    banner.className = "banner-alert" + (isEmergency ? " is-emergency" : "");
    banner.hidden = false;
    el("reminder-banner-text").textContent = message;
  }

  function switchTab(tabId) {
    activeTab = tabId;
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      var isCurrent = btn.getAttribute("data-tab") === tabId;
      btn.classList.toggle("is-active", isCurrent);
      btn.setAttribute("aria-selected", String(isCurrent));
    });
    document.querySelectorAll(".section-panel").forEach(function (panel) {
      panel.classList.toggle("is-active", panel.id === "panel-" + tabId);
    });
  }

  function applyAccessibility() {
    var root = document.documentElement;
    root.setAttribute("data-contrast", state.settings.highContrast ? "high" : "normal");
    root.setAttribute("data-text-size", state.settings.extraLargeText ? "xl" : "normal");

    el("toggle-contrast").classList.toggle("is-active", state.settings.highContrast);
    el("toggle-text-size").classList.toggle("is-active", state.settings.extraLargeText);
    el("toggle-slow-voice").classList.toggle("is-active", state.settings.slowVoice);
    el("toggle-mute").classList.toggle("is-active", state.settings.muted);
  }

  function renderLanguageBar() {
    var wrap = el("language-chips");
    wrap.innerHTML = "";
    Shruti.CONFIG.languages.forEach(function (lang) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lang-btn" + (state.language === lang.code ? " is-selected" : "");
      btn.textContent = lang.nativeLabel + " (" + lang.short + ")";
      btn.addEventListener("click", function () {
        state.language = lang.code;
        saveState();
        renderAll();
        setAssistantOutput(null, t("welcomeMsg"));
      });
      wrap.appendChild(btn);
    });
  }

  function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      var key = node.getAttribute("data-i18n");
      node.textContent = t(key);
    });
    el("command-input").placeholder = t("commandPlaceholder");
    el("voice-status-badge").textContent = Shruti.Speech.isListening() ? t("listening") : t("readyStatus");
    el("mic-btn-label").textContent = Shruti.Speech.isListening() ? t("listening") : t("tapToSpeak");

    var prompts = Shruti.I18n.getAll(state.language).quickPrompts || [];
    var promptWrap = el("quick-prompts");
    promptWrap.innerHTML = "";
    prompts.forEach(function (promptText) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip-btn";
      chip.textContent = promptText;
      chip.addEventListener("click", function () {
        handleCommand(promptText);
      });
      promptWrap.appendChild(chip);
    });
  }

  function renderSosSection() {
    var loc = Shruti.SOS.getLastLocation();
    var locText = loc
      ? "📍 Live GPS Ready: " + loc.lat.toFixed(5) + ", " + loc.lon.toFixed(5) + " (updated " + loc.timestamp + ")"
      : "Location not fetched yet. Tap 'Share My GPS Location' or trigger SOS.";
    el("sos-location-status").textContent = locText;

    var mapLink = el("sos-map-link");
    if (loc) {
      mapLink.href = loc.mapsUrl;
      mapLink.hidden = false;
    } else {
      mapLink.hidden = true;
    }

    Shruti.SOS.renderContacts(el("emergency-contacts-grid"), state.contacts, state.language, function (idx, name, phone) {
      state.contacts[idx].name = name;
      state.contacts[idx].phone = phone;
      saveState();
      renderSosSection();
      showToastBanner("Saved Emergency Contact #" + (idx + 1) + ": " + name, false);
    });
  }

  function triggerSosFlow() {
    var modal = el("sos-modal");
    modal.hidden = false;
    el("sos-countdown-text").textContent = "Starting Emergency Alert in 3 seconds...";
    speakText("Emergency SOS starting. Tap Cancel if this was accidental.");

    Shruti.SOS.startCountdown(
      3,
      function (sec) {
        el("sos-countdown-text").textContent = "Alerting contacts & fetching GPS in " + sec + "...";
      },
      function () {
        el("sos-countdown-text").textContent = "🚨 SOS ACTIVE! Fetching GPS location...";
        Shruti.SOS.fetchLocation(function (loc, err) {
          renderSosSection();
          var firstContact = state.contacts[0];
          var msg = loc
            ? "🚨 SOS Ready for " + firstContact.name + " (" + firstContact.phone + ") with live GPS link."
            : "🚨 SOS Ready (" + (err || "GPS unavailable") + "). Use Call or SMS buttons below.";
          el("sos-countdown-text").textContent = msg;
          showToastBanner(msg, true);
          speakText("Emergency alert is ready. You can call " + firstContact.name + " or send your location now.");
        });
      }
    );
  }

  function renderMedicinesSection() {
    el("water-count-label").textContent = state.waterGlasses + " / 8 Glasses Today";
    Shruti.Medicines.renderList(el("medicine-list"), state.medicines, {
      onToggle: function (id) {
        state.medicines.forEach(function (m) {
          if (m.id === id) m.takenToday = !m.takenToday;
        });
        saveState();
        renderMedicinesSection();
      },
      onDelete: function (id) {
        state.medicines = state.medicines.filter(function (m) { return m.id !== id; });
        saveState();
        renderMedicinesSection();
      }
    });

    Shruti.Medicines.renderChecklist(el("daily-checklist"), state.dailyChecklist, function (itemId) {
      state.dailyChecklist.forEach(function (it) {
        if (it.id === itemId) it.done = !it.done;
      });
      saveState();
      renderMedicinesSection();
    });
  }

  function loadAndRenderWeather() {
    var select = el("city-select");
    var city = Shruti.CONFIG.cities.find(function (c) { return c.id === state.settings.selectedCityId; }) || Shruti.CONFIG.cities[0];
    if (select && select.options.length === 0) {
      Shruti.CONFIG.cities.forEach(function (c) {
        var opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.name;
        select.appendChild(opt);
      });
    }
    if (select) select.value = city.id;

    el("weather-card-body").innerHTML = "<p>Loading live weather for " + city.name + "...</p>";
    Shruti.WeatherNews.fetchWeather(city, function (w) {
      el("weather-card-body").innerHTML =
        '<div style="font-size:2.2rem;font-weight:800;">🌡️ ' + w.temp + "°C — " + w.condition + "</div>" +
        '<p style="margin:8px 0;">City: <strong>' + w.city + "</strong> • Humidity: <strong>" + w.humidity + "%</strong> • Wind: <strong>" + w.wind + " km/h</strong></p>" +
        '<span class="status-tag">Source: ' + w.source + "</span>";
    });
  }

  function loadAndRenderNews() {
    Shruti.WeatherNews.fetchNews(function (articles, source) {
      var list = el("news-list");
      list.innerHTML = "";
      articles.forEach(function (item) {
        var card = document.createElement("div");
        card.className = "contact-card";
        card.innerHTML =
          '<span class="status-tag">' + (item.category || "News") + " • " + source + "</span>" +
          '<h3 style="margin:4px 0;">' + item.title + "</h3>" +
          "<p style=\"margin:0;\">" + item.summary + "</p>";
        list.appendChild(card);
      });
    });
  }

  function renderSmartHomeSection() {
    Shruti.SmartHome.renderTvRemote(el("tv-remote-container"), state.tv, function (action, value) {
      if (action === "power") state.tv.power = !state.tv.power;
      if (action === "mute") state.tv.muted = !state.tv.muted;
      if (action === "volUp") {
        state.tv.power = true;
        state.tv.muted = false;
        state.tv.volume = Math.min(100, state.tv.volume + 10);
      }
      if (action === "volDown") {
        state.tv.volume = Math.max(0, state.tv.volume - 10);
      }
      if (action === "chNext") {
        state.tv.power = true;
        state.tv.channelIndex = (state.tv.channelIndex + 1) % state.tv.channels.length;
      }
      if (action === "chPrev") {
        state.tv.power = true;
        state.tv.channelIndex = (state.tv.channelIndex - 1 + state.tv.channels.length) % state.tv.channels.length;
      }
      if (action === "channel") {
        state.tv.power = true;
        state.tv.channelIndex = value;
      }
      saveState();
      renderSmartHomeSection();
    });

    Shruti.SmartHome.renderDevices(el("smart-devices-grid"), state.smartDevices, function (action, devId, delta) {
      state.smartDevices.forEach(function (d) {
        if (d.id !== devId) return;
        if (action === "toggle") d.on = !d.on;
        if (action === "temp") {
          d.on = true;
          d.temp = Math.max(d.min, Math.min(d.max, d.temp + delta));
        }
      });
      saveState();
      renderSmartHomeSection();
    });
  }

  function renderPhoneSection() {
    Shruti.PhoneApps.renderAppsGrid(el("phone-apps-grid"), function (appId) {
      Shruti.PhoneApps.openApp(appId, function (feedback) {
        el("phone-feedback").textContent = feedback;
        speakText(feedback);
      });
    });

    Shruti.PhoneApps.renderQuickControls(el("phone-quick-controls"), state.phoneControls, function (kind, key, val) {
      if (kind === "toggle") state.phoneControls[key] = !state.phoneControls[key];
      if (kind === "range") state.phoneControls[key] = val;
      saveState();
      renderPhoneSection();
    });
  }

  function handleCommand(rawText) {
    var text = (rawText || "").trim();
    if (!text) return;
    var intent = Shruti.Assistant.detectIntent(text);
    var reply = "";

    switch (intent.type) {
      case "sos":
        switchTab("sos");
        triggerSosFlow();
        reply = "Opening SOS Emergency assistance now.";
        break;
      case "weather":
        switchTab("weather");
        loadAndRenderWeather();
        reply = Shruti.WeatherNews.getLatestWeatherSummary();
        break;
      case "news":
        switchTab("weather");
        reply = Shruti.WeatherNews.getLatestNewsSpeech();
        break;
      case "medicine":
        switchTab("care");
        reply = Shruti.Medicines.getSummarySpeech(state.medicines, state.language);
        break;
      case "tv_on":
        switchTab("smart");
        state.tv.power = true;
        saveState();
        renderSmartHomeSection();
        reply = "Smart TV is now turned ON.";
        break;
      case "tv_off":
        switchTab("smart");
        state.tv.power = false;
        saveState();
        renderSmartHomeSection();
        reply = "Smart TV has been turned OFF.";
        break;
      case "tv_vol_up":
        switchTab("smart");
        state.tv.power = true;
        state.tv.volume = Math.min(100, state.tv.volume + 10);
        saveState();
        renderSmartHomeSection();
        reply = "TV volume increased to " + state.tv.volume + " percent.";
        break;
      case "tv_vol_down":
        switchTab("smart");
        state.tv.volume = Math.max(0, state.tv.volume - 10);
        saveState();
        renderSmartHomeSection();
        reply = "TV volume lowered to " + state.tv.volume + " percent.";
        break;
      case "light_on":
      case "light_off":
        switchTab("smart");
        state.smartDevices[0].on = intent.type === "light_on";
        saveState();
        renderSmartHomeSection();
        reply = "Living Room Light is now " + (state.smartDevices[0].on ? "ON." : "OFF.");
        break;
      case "fan_toggle":
        switchTab("smart");
        state.smartDevices[1].on = !state.smartDevices[1].on;
        saveState();
        renderSmartHomeSection();
        reply = "Bedroom Fan is now " + (state.smartDevices[1].on ? "ON." : "OFF.");
        break;
      case "ac_toggle":
        switchTab("smart");
        state.smartDevices[2].on = !state.smartDevices[2].on;
        saveState();
        renderSmartHomeSection();
        reply = "Bedroom AC is now " + (state.smartDevices[2].on ? "ON at " + state.smartDevices[2].temp + " degrees." : "OFF.");
        break;
      case "open_app":
        switchTab("phone");
        Shruti.PhoneApps.openApp(intent.appId, function (msg) { reply = msg; });
        reply = reply || "Opening requested phone application.";
        break;
      case "call_contact":
        switchTab("sos");
        var first = state.contacts[0];
        reply = "Showing your emergency contacts. Tap Call to dial " + first.name + " at " + first.phone + ".";
        break;
      case "time":
        reply = Shruti.Assistant.buildReply("time", state.language);
        break;
      default:
        reply = Shruti.Assistant.buildReply("help", state.language);
        break;
    }

    setAssistantOutput(text, reply);
  }

  function updateClock() {
    var now = new Date();
    el("live-clock").textContent =
      "🕒 " +
      now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) +
      " • " +
      now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
  }

  function bindEvents() {
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    el("header-sos-btn").addEventListener("click", function () {
      switchTab("sos");
      triggerSosFlow();
    });

    el("trigger-sos-btn").addEventListener("click", triggerSosFlow);

    el("share-location-btn").addEventListener("click", function () {
      el("sos-location-status").textContent = "Fetching live GPS coordinates...";
      Shruti.SOS.fetchLocation(function (loc, err) {
        renderSosSection();
        if (err && !loc) {
          showToastBanner("GPS note: " + err, false);
        } else {
          Shruti.SOS.shareLocation(loc, function (msg) {
            showToastBanner(msg, false);
            speakText(msg);
          });
        }
      });
    });

    el("sos-cancel-btn").addEventListener("click", function () {
      Shruti.SOS.cancelCountdown();
      el("sos-modal").hidden = true;
      Shruti.Speech.stopSpeaking();
    });

    el("sos-dismiss-btn").addEventListener("click", function () {
      Shruti.SOS.cancelCountdown();
      el("sos-modal").hidden = true;
    });

    el("dismiss-banner-btn").addEventListener("click", function () {
      el("reminder-banner").hidden = true;
    });

    el("mic-button").addEventListener("click", function () {
      var micBtn = el("mic-button");
      Shruti.Speech.startListening(state.language, {
        onStart: function () {
          micBtn.classList.add("is-listening");
          el("voice-status-badge").textContent = t("listening");
          el("mic-btn-label").textContent = t("listening");
        },
        onResult: function (transcript, isFinal) {
          el("transcript-text").textContent = transcript;
          if (isFinal) handleCommand(transcript);
        },
        onError: function () {
          micBtn.classList.remove("is-listening");
          el("voice-status-badge").textContent = t("readyStatus");
          el("mic-btn-label").textContent = t("tapToSpeak");
          setAssistantOutput(null, "Microphone unavailable or blocked. Please type your request or tap a quick prompt below.");
        },
        onUnsupported: function () {
          setAssistantOutput(null, "Voice recognition is not supported in this browser. Use Chrome/Edge or type your command below.");
        },
        onEnd: function () {
          micBtn.classList.remove("is-listening");
          el("voice-status-badge").textContent = t("readyStatus");
          el("mic-btn-label").textContent = t("tapToSpeak");
        }
      });
    });

    el("command-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = el("command-input");
      handleCommand(inp.value);
      inp.value = "";
    });

    el("toggle-contrast").addEventListener("click", function () {
      state.settings.highContrast = !state.settings.highContrast;
      saveState();
      applyAccessibility();
    });

    el("toggle-text-size").addEventListener("click", function () {
      state.settings.extraLargeText = !state.settings.extraLargeText;
      saveState();
      applyAccessibility();
    });

    el("toggle-slow-voice").addEventListener("click", function () {
      state.settings.slowVoice = !state.settings.slowVoice;
      saveState();
      applyAccessibility();
    });

    el("toggle-mute").addEventListener("click", function () {
      state.settings.muted = !state.settings.muted;
      if (state.settings.muted) Shruti.Speech.stopSpeaking();
      saveState();
      applyAccessibility();
    });

    el("add-medicine-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = el("med-name").value.trim();
      var dosage = el("med-dosage").value.trim() || "1 Tablet";
      var time = el("med-time").value || "09:00";
      var slot = el("med-slot").value;
      if (!name) return;

      state.medicines.push({
        id: "m_" + Date.now(),
        name: name,
        dosage: dosage,
        time: time,
        slot: slot,
        takenToday: false
      });
      saveState();
      e.target.reset();
      renderMedicinesSection();
      showToastBanner("Added medicine reminder: " + name + " at " + time, false);
    });

    el("test-reminder-btn").addEventListener("click", function () {
      var msg = Shruti.Medicines.getSummarySpeech(state.medicines, state.language);
      showToastBanner("💊 Medicine Reminder: " + msg, false);
      speakText(msg);
    });

    el("reset-meds-btn").addEventListener("click", function () {
      state.medicines.forEach(function (m) { m.takenToday = false; });
      saveState();
      renderMedicinesSection();
    });

    el("water-plus-btn").addEventListener("click", function () {
      state.waterGlasses = Math.min(12, state.waterGlasses + 1);
      saveState();
      renderMedicinesSection();
    });

    el("water-minus-btn").addEventListener("click", function () {
      state.waterGlasses = Math.max(0, state.waterGlasses - 1);
      saveState();
      renderMedicinesSection();
    });

    el("city-select").addEventListener("change", function (e) {
      state.settings.selectedCityId = e.target.value;
      saveState();
      loadAndRenderWeather();
    });

    el("refresh-weather-btn").addEventListener("click", loadAndRenderWeather);
    el("speak-weather-btn").addEventListener("click", function () {
      speakText(Shruti.WeatherNews.getLatestWeatherSummary());
    });
    el("speak-news-btn").addEventListener("click", function () {
      speakText(Shruti.WeatherNews.getLatestNewsSpeech());
    });

    el("stop-camera-btn").addEventListener("click", function () {
      Shruti.PhoneApps.toggleCamera(function (msg) {
        el("phone-feedback").textContent = msg;
      });
    });
  }

  function renderAll() {
    applyAccessibility();
    renderLanguageBar();
    applyTranslations();
    renderSosSection();
    renderMedicinesSection();
    renderSmartHomeSection();
    renderPhoneSection();
  }

  function init() {
    bindEvents();
    renderAll();
    updateClock();
    loadAndRenderWeather();
    loadAndRenderNews();
    el("assistant-reply").textContent = t("welcomeMsg");

    global.setInterval(updateClock, 15000);
    global.setInterval(function () {
      Shruti.Medicines.checkDueReminders(state.medicines, function (med) {
        var msg = "Time to take " + med.name + " (" + med.dosage + ")";
        showToastBanner("💊 " + msg, false);
        speakText(msg);
      });
    }, 30000);

    if ("serviceWorker" in navigator && global.location.protocol.indexOf("http") === 0) {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
