(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});
  var activeStream = null;

  Shruti.PhoneApps = {
    openApp: function (appId, onFeedback) {
      var app = Shruti.CONFIG.phoneApps.find(function (a) { return a.id === appId; });
      if (!app) return;

      if (app.action === "camera") {
        this.toggleCamera(onFeedback);
        return;
      }
      if (app.action === "speakTime") {
        var nowText = Shruti.Assistant.buildReply("time", "en-IN");
        onFeedback(nowText);
        return;
      }
      if (app.url) {
        if (app.url.indexOf("tel:") === 0) {
          global.location.href = app.url;
        } else {
          global.open(app.url, "_blank", "noopener,noreferrer");
        }
        onFeedback("Opening " + app.name + ".");
      }
    },
    toggleCamera: function (onFeedback) {
      var videoEl = document.getElementById("camera-preview-video");
      var boxEl = document.getElementById("camera-preview-box");
      if (!videoEl || !boxEl) return;

      if (activeStream) {
        activeStream.getTracks().forEach(function (t) { t.stop(); });
        activeStream = null;
        videoEl.srcObject = null;
        boxEl.hidden = true;
        onFeedback("Camera preview closed.");
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        onFeedback("Camera access is not supported in this browser.");
        return;
      }

      navigator.mediaDevices.getUserMedia({ video: true })
        .then(function (stream) {
          activeStream = stream;
          videoEl.srcObject = stream;
          boxEl.hidden = false;
          onFeedback("Camera preview started.");
        })
        .catch(function () {
          onFeedback("Camera permission was denied or no camera was detected.");
        });
    },
    renderAppsGrid: function (container, onLaunch) {
      if (!container) return;
      container.innerHTML = "";
      Shruti.CONFIG.phoneApps.forEach(function (app) {
        var card = document.createElement("div");
        card.className = "device-card";
        card.innerHTML =
          '<div><div style="font-size:1.3rem;font-weight:800;">' + app.icon + " " + app.name + "</div>" +
          '<p class="brand-subtitle">' + app.note + "</p></div>" +
          '<button type="button" class="btn btn-primary btn-lg btn-block">Open ' + app.name + "</button>";
        card.querySelector("button").addEventListener("click", function () {
          onLaunch(app.id);
        });
        container.appendChild(card);
      });
    },
    renderQuickControls: function (container, controls, onChange) {
      if (!container) return;
      container.innerHTML =
        '<div class="grid-3">' +
          '<button type="button" class="btn btn-lg ' + (controls.wifi ? "btn-secondary" : "") + '" data-phone-toggle="wifi">📶 Wi-Fi: ' + (controls.wifi ? "ON" : "OFF") + "</button>" +
          '<button type="button" class="btn btn-lg ' + (controls.bluetooth ? "btn-secondary" : "") + '" data-phone-toggle="bluetooth">🔵 Bluetooth: ' + (controls.bluetooth ? "ON" : "OFF") + "</button>" +
          '<button type="button" class="btn btn-lg ' + (controls.flashlight ? "btn-secondary" : "") + '" data-phone-toggle="flashlight">🔦 Flashlight: ' + (controls.flashlight ? "ON" : "OFF") + "</button>" +
        "</div>" +
        '<div class="grid-2" style="margin-top:14px;">' +
          '<label class="card stack-sm"><strong>☀️ Screen Brightness: ' + controls.brightness + "%</strong>" +
            '<input type="range" min="20" max="100" value="' + controls.brightness + '" data-phone-range="brightness" />' +
          "</label>" +
          '<label class="card stack-sm"><strong>🔔 Ring Volume: ' + controls.ringVolume + "%</strong>" +
            '<input type="range" min="0" max="100" value="' + controls.ringVolume + '" data-phone-range="ringVolume" />' +
          "</label>" +
        "</div>";

      container.querySelectorAll("[data-phone-toggle]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          onChange("toggle", btn.getAttribute("data-phone-toggle"));
        });
      });
      container.querySelectorAll("[data-phone-range]").forEach(function (inp) {
        inp.addEventListener("change", function () {
          onChange("range", inp.getAttribute("data-phone-range"), Number(inp.value));
        });
      });
    }
  };
})(window);
