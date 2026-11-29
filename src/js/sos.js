(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});

  var lastLocation = null;
  var countdownTimer = null;

  function formatSmsHref(phone, message) {
    var cleanPhone = (phone || "").replace(/[^\d+]/g, "");
    var encoded = encodeURIComponent(message);
    return "sms:" + cleanPhone + "?body=" + encoded;
  }

  function formatTelHref(phone) {
    var cleanPhone = (phone || "").replace(/[^\d+]/g, "");
    return "tel:" + cleanPhone;
  }

  function buildSosMessage(loc) {
    var base = "EMERGENCY SOS from SHRUTI User: I need urgent assistance.";
    if (loc) {
      return base + " My live location: " + loc.mapsUrl + " (accuracy ~" + Math.round(loc.accuracy) + "m)";
    }
    return base + " Please call me immediately.";
  }

  Shruti.SOS = {
    getLastLocation: function () {
      return lastLocation;
    },
    fetchLocation: function (onDone) {
      if (!navigator.geolocation) {
        onDone(null, "Geolocation is not supported in this browser.");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          var lat = pos.coords.latitude;
          var lon = pos.coords.longitude;
          lastLocation = {
            lat: lat,
            lon: lon,
            accuracy: pos.coords.accuracy || 0,
            timestamp: new Date().toLocaleTimeString(),
            mapsUrl: "https://maps.google.com/?q=" + lat.toFixed(6) + "," + lon.toFixed(6)
          };
          onDone(lastLocation, null);
        },
        function (err) {
          onDone(null, err && err.message ? err.message : "Location permission denied.");
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    },
    shareLocation: function (loc, onFeedback) {
      var text = buildSosMessage(loc);
      if (navigator.share) {
        navigator.share({
          title: "SHRUTI Emergency Location",
          text: text,
          url: loc ? loc.mapsUrl : undefined
        }).then(function () {
          onFeedback("Location shared successfully.");
        }).catch(function () {
          onFeedback("Share cancelled.");
        });
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          onFeedback("SOS message and GPS link copied to clipboard.");
        }).catch(function () {
          onFeedback(text);
        });
        return;
      }
      onFeedback(text);
    },
    startCountdown: function (seconds, onTick, onTrigger) {
      this.cancelCountdown();
      var remaining = seconds;
      onTick(remaining);
      countdownTimer = global.setInterval(function () {
        remaining -= 1;
        if (remaining <= 0) {
          global.clearInterval(countdownTimer);
          countdownTimer = null;
          onTrigger();
        } else {
          onTick(remaining);
        }
      }, 1000);
    },
    cancelCountdown: function () {
      if (countdownTimer) {
        global.clearInterval(countdownTimer);
        countdownTimer = null;
      }
    },
    renderContacts: function (container, contacts, lang, onSave) {
      if (!container) return;
      var t = function (k) { return Shruti.I18n.t(lang, k); };
      var sosMsg = buildSosMessage(lastLocation);

      container.innerHTML = "";
      contacts.forEach(function (contact, idx) {
        var card = document.createElement("div");
        card.className = "contact-card";

        card.innerHTML =
          '<div class="row-wrap" style="justify-content:space-between;">' +
            "<strong>#" + (idx + 1) + " " + contact.relation + "</strong>" +
            '<span class="status-tag">Priority ' + (idx + 1) + "</span>" +
          "</div>" +
          '<label class="stack-sm"><span>Name</span>' +
            '<input class="input-field" type="text" data-field="name" value="' + contact.name.replace(/"/g, "&quot;") + '" />' +
          "</label>" +
          '<label class="stack-sm"><span>Phone Number</span>' +
            '<input class="input-field" type="tel" data-field="phone" value="' + contact.phone.replace(/"/g, "&quot;") + '" />' +
          "</label>" +
          '<div class="row-wrap">' +
            '<a class="btn btn-danger" style="flex:1;" href="' + formatTelHref(contact.phone) + '">📞 ' + t("callNow") + "</a>" +
            '<a class="btn btn-primary" style="flex:1;" href="' + formatSmsHref(contact.phone, sosMsg) + '">💬 ' + t("sendSms") + "</a>" +
          "</div>" +
          '<button type="button" class="btn btn-block" data-save-index="' + idx + '">💾 ' + t("saveContact") + "</button>";

        card.querySelector("[data-save-index]").addEventListener("click", function () {
          var nameVal = card.querySelector('[data-field="name"]').value.trim();
          var phoneVal = card.querySelector('[data-field="phone"]').value.trim();
          if (nameVal && phoneVal) {
            onSave(idx, nameVal, phoneVal);
          }
        });

        container.appendChild(card);
      });
    }
  };
})(window);
