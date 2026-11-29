(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});

  var INTENT_KEYWORDS = {
    sos: ["sos", "emergency", "help me", "danger", "bachao", "madad", "साहाय्य", "मदद", "आपातकाल", "সাহায্য", "জরুরি", "அவசரம்", "உதவி", "అత్యవసరం", "సహాయం", "आणीबाणी"],
    weather: ["weather", "temperature", "rain", "forecast", "mausam", "मौसम", "आबहावा", "আবহাওয়া", "வானிலை", "వాతావరణం", "हवामान"],
    news: ["news", "headline", "samachar", "khabar", "समाचार", "खबर", "খবর", "সংবাদ", "செய்தி", "వార్త", "बातम्या"],
    medicine: ["medicine", "pill", "tablet", "dawai", "dava", "दवाई", "दवा", "ওষুধ", "மருந்து", "మందు", "औषध", "water", "reminder"],
    tvOn: ["tv on", "turn on tv", "start tv", "टीवी चालू", "টিভি চালু", "டிவி ஆன்", "టీవీ ఆన్", "टीव्ही चालू"],
    tvOff: ["tv off", "turn off tv", "stop tv", "टीवी बंद", "টিভি বন্ধ", "டிவி ஆஃப்", "టీవీ ఆఫ్", "टीव्ही बंद"],
    volumeUp: ["volume up", "louder", "increase volume", "आवाज बढ़ा", "ভলিউম বাড়া", "ஒலி அதிகம்", "వాల్యూమ్ పెంచు", "आवाज वाढव"],
    volumeDown: ["volume down", "quieter", "decrease volume", "आवाज कम", "ভলিউম কমা", "ஒலி குறை", "వాల్యూమ్ తగ్గించు", "आवाज कमी"],
    smartLightOn: ["light on", "lights on", "turn on light", "बत्ती जलाओ", "लाइट चालू", "আলো জ্বালাও", "லைட் ஆன்", "లైట్ ఆన్", "दिवा लाव"],
    smartLightOff: ["light off", "lights off", "turn off light", "बत्ती बुझाओ", "लाइट बंद", "আলো নেভাও", "லைட் ஆஃப்", "లైట్ ఆఫ్", "दिवा बंद"],
    smartFan: ["fan", "पंखा", "পাখা", "ஃபேன", "ఫ్యాన్"],
    smartAc: ["ac", "air conditioner", "cool", "एसी", "এসি"],
    phoneWhatsapp: ["whatsapp", "व्हाट्सएप", "হোয়াটসঅ্যাপ", "வாட்ஸ்அப்", "వాట్సాప్"],
    phoneYoutube: ["youtube", "यूट्यूब", "ইউটিউব", "யூடியூப்", "యూట్యూబ్"],
    phoneMaps: ["map", "maps", "direction", "नक्शा", "ম্যাপ", "மேப்"],
    phoneCall: ["call", "dial", "phone", "कॉल", "কল", "அழை", "కాల్"],
    time: ["time", "date", "clock", "samay", "baje", "समय", "कटा বাজে", "நேரம்", "సమయం", "वाजले"]
  };

  function hasAny(text, list) {
    return list.some(function (kw) {
      return text.indexOf(kw) !== -1;
    });
  }

  Shruti.Assistant = {
    detectIntent: function (rawText) {
      var text = (rawText || "").toLowerCase().trim();
      if (!text) return { type: "empty" };

      if (hasAny(text, INTENT_KEYWORDS.sos)) return { type: "sos" };
      if (hasAny(text, INTENT_KEYWORDS.weather)) return { type: "weather" };
      if (hasAny(text, INTENT_KEYWORDS.news)) return { type: "news" };
      if (hasAny(text, INTENT_KEYWORDS.medicine)) return { type: "medicine" };
      if (hasAny(text, INTENT_KEYWORDS.tvOn)) return { type: "tv_on" };
      if (hasAny(text, INTENT_KEYWORDS.tvOff)) return { type: "tv_off" };
      if (hasAny(text, INTENT_KEYWORDS.volumeUp)) return { type: "tv_vol_up" };
      if (hasAny(text, INTENT_KEYWORDS.volumeDown)) return { type: "tv_vol_down" };
      if (hasAny(text, INTENT_KEYWORDS.smartLightOn)) return { type: "light_on" };
      if (hasAny(text, INTENT_KEYWORDS.smartLightOff)) return { type: "light_off" };
      if (hasAny(text, INTENT_KEYWORDS.smartFan)) return { type: "fan_toggle" };
      if (hasAny(text, INTENT_KEYWORDS.smartAc)) return { type: "ac_toggle" };
      if (hasAny(text, INTENT_KEYWORDS.phoneWhatsapp)) return { type: "open_app", appId: "whatsapp" };
      if (hasAny(text, INTENT_KEYWORDS.phoneYoutube)) return { type: "open_app", appId: "youtube" };
      if (hasAny(text, INTENT_KEYWORDS.phoneMaps)) return { type: "open_app", appId: "maps" };
      if (hasAny(text, INTENT_KEYWORDS.phoneCall)) return { type: "call_contact" };
      if (hasAny(text, INTENT_KEYWORDS.time)) return { type: "time" };

      return { type: "help" };
    },
    buildReply: function (intentType, lang, contextMessage) {
      var isHi = lang === "hi-IN";
      var isBn = lang === "bn-IN";
      if (contextMessage) return contextMessage;

      if (intentType === "time") {
        var now = new Date();
        var timeStr = now.toLocaleTimeString(lang || "en-IN", { hour: "2-digit", minute: "2-digit" });
        var dateStr = now.toLocaleDateString(lang || "en-IN", { weekday: "long", month: "long", day: "numeric" });
        if (isHi) return "अभी समय " + timeStr + " है, और आज " + dateStr + " है।";
        if (isBn) return "এখন সময় " + timeStr + ", আজ " + dateStr + "।";
        return "The current time is " + timeStr + " on " + dateStr + ".";
      }

      if (isHi) {
        return "मैं आपकी मौसम, समाचार, दवाई रिमाइंडर, स्मार्ट टीवी, फोन कॉल और SOS आपातकालीन मदद कर सकती हूँ।";
      }
      if (isBn) {
        return "আমি আপনাকে আবহাওয়া, খবর, ওষুধের রিমাইন্ডার, স্মার্ট টিভি, ফোন কল ও SOS সাহায্যে সহায়তা করতে পারি।";
      }
      return "I can help with weather, news, medicine reminders, Smart TV & lights, phone apps, or SOS emergency contacts.";
    }
  };
})(window);
