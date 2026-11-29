(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});
  var STORAGE_KEY = "shruti_app_state_v1";

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getDefaultState() {
    return {
      language: Shruti.CONFIG.defaultLanguage,
      settings: {
        highContrast: false,
        extraLargeText: false,
        slowVoice: false,
        muted: false,
        selectedCityId: "kolkata"
      },
      contacts: clone(Shruti.CONFIG.defaultContacts),
      medicines: clone(Shruti.CONFIG.defaultMedicines),
      waterGlasses: 3,
      dailyChecklist: [
        { id: "d1", label: "Morning walk or light stretching", done: false },
        { id: "d2", label: "Drink 6 glasses of water", done: false },
        { id: "d3", label: "Check blood pressure reading", done: false }
      ],
      smartDevices: clone(Shruti.CONFIG.defaultSmartDevices),
      tv: clone(Shruti.CONFIG.defaultTv),
      phoneControls: {
        wifi: true,
        bluetooth: false,
        flashlight: false,
        brightness: 80,
        ringVolume: 85
      }
    };
  }

  Shruti.Storage = {
    load: function () {
      var defaults = getDefaultState();
      try {
        var raw = global.localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaults;
        var parsed = JSON.parse(raw);
        return {
          language: parsed.language || defaults.language,
          settings: Object.assign({}, defaults.settings, parsed.settings || {}),
          contacts: Array.isArray(parsed.contacts) && parsed.contacts.length === 3 ? parsed.contacts : defaults.contacts,
          medicines: Array.isArray(parsed.medicines) ? parsed.medicines : defaults.medicines,
          waterGlasses: typeof parsed.waterGlasses === "number" ? parsed.waterGlasses : defaults.waterGlasses,
          dailyChecklist: Array.isArray(parsed.dailyChecklist) ? parsed.dailyChecklist : defaults.dailyChecklist,
          smartDevices: Array.isArray(parsed.smartDevices) ? parsed.smartDevices : defaults.smartDevices,
          tv: Object.assign({}, defaults.tv, parsed.tv || {}),
          phoneControls: Object.assign({}, defaults.phoneControls, parsed.phoneControls || {})
        };
      } catch (err) {
        return defaults;
      }
    },
    save: function (state) {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (err) {
        // Ignore storage quota errors gracefully
      }
    }
  };
})(window);
