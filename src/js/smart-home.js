(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});

  Shruti.SmartHome = {
    renderTvRemote: function (container, tvState, onAction) {
      if (!container) return;
      var ch = tvState.channels[tvState.channelIndex] || tvState.channels[0];
      var screenText = tvState.power
        ? "📺 ON — Ch " + ch.number + ": " + ch.name + " (" + ch.category + ")"
        : "📺 TV is Standby (OFF)";

      container.innerHTML =
        '<div class="tv-screen">' +
          '<div style="font-size:1.25rem;font-weight:800;margin-bottom:6px;">' + screenText + "</div>" +
          "<div>Volume: <strong>" + (tvState.muted ? "MUTED" : tvState.volume + "%") + "</strong></div>" +
        "</div>" +
        '<div class="grid-3">' +
          '<button type="button" class="btn btn-lg ' + (tvState.power ? "btn-danger" : "btn-primary") + '" data-tv="power">' +
            (tvState.power ? "⏻ Turn TV OFF" : "⏻ Turn TV ON") +
          "</button>" +
          '<button type="button" class="btn btn-lg" data-tv="volUp">🔊 Volume +</button>' +
          '<button type="button" class="btn btn-lg" data-tv="volDown">🔉 Volume -</button>' +
          '<button type="button" class="btn btn-lg" data-tv="chPrev">⬅️ Prev Channel</button>' +
          '<button type="button" class="btn btn-lg" data-tv="chNext">➡️ Next Channel</button>' +
          '<button type="button" class="btn btn-lg ' + (tvState.muted ? "btn-secondary" : "") + '" data-tv="mute">' +
            (tvState.muted ? "🔈 Unmute" : "🔇 Mute") +
          "</button>" +
        "</div>" +
        '<div class="row-wrap">' +
          tvState.channels.map(function (c, i) {
            var active = tvState.power && i === tvState.channelIndex;
            return '<button type="button" class="btn ' + (active ? "btn-primary" : "") + '" data-tv-ch="' + i + '">' + c.number + " " + c.name + "</button>";
          }).join("") +
        "</div>";

      container.querySelectorAll("[data-tv]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          onAction(btn.getAttribute("data-tv"));
        });
      });
      container.querySelectorAll("[data-tv-ch]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          onAction("channel", Number(btn.getAttribute("data-tv-ch")));
        });
      });
    },
    renderDevices: function (container, devices, onDeviceAction) {
      if (!container) return;
      container.innerHTML = "";
      devices.forEach(function (dev) {
        var card = document.createElement("div");
        card.className = "device-card" + (dev.on ? " is-on" : "");

        var statusLabel = dev.type === "lock"
          ? (dev.on ? "Locked Safely" : "Unlocked")
          : (dev.on ? "ON" : "OFF");

        var extraHtml = "";
        if (dev.type === "thermostat") {
          extraHtml =
            '<div class="row-wrap">' +
              '<button type="button" class="btn" data-temp="-1">➖ Cooler</button>' +
              '<strong style="font-size:1.25rem;">' + dev.temp + "°C</strong>" +
              '<button type="button" class="btn" data-temp="1">➕ Warmer</button>' +
            "</div>";
        }

        card.innerHTML =
          '<div class="row-wrap" style="justify-content:space-between;">' +
            '<div style="font-size:1.2rem;font-weight:800;">' + dev.icon + " " + dev.name + "</div>" +
            '<span class="status-tag ' + (dev.on ? "is-on" : "") + '">' + statusLabel + "</span>" +
          "</div>" +
          extraHtml +
          '<button type="button" class="btn btn-block ' + (dev.on ? "btn-secondary" : "btn-primary") + '" data-toggle-dev="' + dev.id + '">' +
            (dev.type === "lock"
              ? (dev.on ? "🔓 Unlock Door" : "🔒 Lock Door")
              : (dev.on ? "Turn OFF" : "Turn ON")) +
          "</button>";

        card.querySelector("[data-toggle-dev]").addEventListener("click", function () {
          onDeviceAction("toggle", dev.id);
        });
        card.querySelectorAll("[data-temp]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            onDeviceAction("temp", dev.id, Number(btn.getAttribute("data-temp")));
          });
        });

        container.appendChild(card);
      });
    }
  };
})(window);
