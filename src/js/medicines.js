(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});
  var alertedKeys = {};

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  Shruti.Medicines = {
    getPendingCount: function (medicines) {
      return medicines.filter(function (m) { return !m.takenToday; }).length;
    },
    getSummarySpeech: function (medicines, lang) {
      var pending = medicines.filter(function (m) { return !m.takenToday; });
      if (pending.length === 0) {
        return lang === "hi-IN"
          ? "बहुत बढ़िया! आपने आज की सभी दवाइयाँ ले ली हैं।"
          : "Great job! You have taken all your medicines for today.";
      }
      var next = pending[0];
      if (lang === "hi-IN") {
        return "आपकी " + pending.length + " दवाई बाकी है। अगली दवाई " + next.name + " (" + next.time + ") है।";
      }
      return "You have " + pending.length + " pending medicine(s). Next is " + next.name + " at " + next.time + ".";
    },
    checkDueReminders: function (medicines, onDue) {
      var now = new Date();
      var hh = String(now.getHours()).padStart(2, "0");
      var mm = String(now.getMinutes()).padStart(2, "0");
      var currentHHMM = hh + ":" + mm;
      var dayKey = now.toISOString().slice(0, 10);

      medicines.forEach(function (med) {
        var alertId = dayKey + "_" + med.id + "_" + med.time;
        if (!med.takenToday && med.time === currentHHMM && !alertedKeys[alertId]) {
          alertedKeys[alertId] = true;
          onDue(med);
        }
      });
    },
    renderList: function (container, medicines, handlers) {
      if (!container) return;
      container.innerHTML = "";

      if (medicines.length === 0) {
        container.innerHTML = '<p class="brand-subtitle">No medicines added yet. Use the form above to add one.</p>';
        return;
      }

      medicines.forEach(function (med) {
        var row = document.createElement("div");
        row.className = "med-item" + (med.takenToday ? " is-taken" : "");
        row.innerHTML =
          "<div>" +
            '<div style="font-weight:800;font-size:1.15rem;">💊 ' + escapeHtml(med.name) + "</div>" +
            "<div>" + escapeHtml(med.dosage) + " • <strong>" + escapeHtml(med.time) + "</strong> (" + escapeHtml(med.slot) + ")</div>" +
          "</div>" +
          '<div class="row-wrap">' +
            '<button type="button" class="btn ' + (med.takenToday ? "btn-secondary" : "btn-primary") + '" data-toggle-id="' + escapeHtml(med.id) + '">' +
              (med.takenToday ? "✅ Taken" : "Mark Taken") +
            "</button>" +
            '<button type="button" class="btn" data-delete-id="' + escapeHtml(med.id) + '" aria-label="Remove ' + escapeHtml(med.name) + '">🗑️ Remove</button>' +
          "</div>";

        row.querySelector("[data-toggle-id]").addEventListener("click", function () {
          handlers.onToggle(med.id);
        });
        row.querySelector("[data-delete-id]").addEventListener("click", function () {
          handlers.onDelete(med.id);
        });
        container.appendChild(row);
      });
    },
    renderChecklist: function (container, items, onToggle) {
      if (!container) return;
      container.innerHTML = "";
      items.forEach(function (item) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-block" + (item.done ? " btn-secondary" : "");
        btn.style.justifyContent = "flex-start";
        btn.textContent = (item.done ? "✅ " : "⬜ ") + item.label;
        btn.addEventListener("click", function () {
          onToggle(item.id);
        });
        container.appendChild(btn);
      });
    }
  };
})(window);
