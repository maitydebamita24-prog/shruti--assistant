(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});

  Shruti.CONFIG = {
    appName: "SHRUTI",
    defaultLanguage: "en-IN",
    languages: [
      { code: "en-IN", short: "EN", label: "English", nativeLabel: "English" },
      { code: "hi-IN", short: "HI", label: "Hindi", nativeLabel: "हिन्दी" },
      { code: "bn-IN", short: "BN", label: "Bengali", nativeLabel: "বাংলা" },
      { code: "ta-IN", short: "TA", label: "Tamil", nativeLabel: "தமிழ்" },
      { code: "te-IN", short: "TE", label: "Telugu", nativeLabel: "తెలుగు" },
      { code: "mr-IN", short: "MR", label: "Marathi", nativeLabel: "मराठी" }
    ],
    defaultContacts: [
      { id: "c1", name: "Aarav (Son)", relation: "Family", phone: "+919800011111" },
      { id: "c2", name: "Dr. Meera Sen", relation: "Doctor", phone: "+919800022222" },
      { id: "c3", name: "National Emergency", relation: "Helpline", phone: "112" }
    ],
    defaultMedicines: [
      { id: "m1", name: "Blood Pressure Tablet", dosage: "1 Tablet", time: "08:00", slot: "Morning", takenToday: false },
      { id: "m2", name: "Vitamin D3", dosage: "1 Capsule", time: "13:00", slot: "Afternoon", takenToday: false },
      { id: "m3", name: "Diabetes Tablet", dosage: "1 Tablet", time: "20:30", slot: "Night", takenToday: false }
    ],
    defaultSmartDevices: [
      { id: "light_living", name: "Living Room Light", icon: "💡", type: "toggle", on: true },
      { id: "fan_bedroom", name: "Bedroom Fan", icon: "🌀", type: "toggle", on: false },
      { id: "ac_bedroom", name: "Bedroom AC", icon: "❄️", type: "thermostat", on: false, temp: 25, min: 18, max: 30 },
      { id: "door_main", name: "Main Door Lock", icon: "🔒", type: "lock", on: true },
      { id: "geyser_bath", name: "Bathroom Geyser", icon: "🚿", type: "toggle", on: false }
    ],
    defaultTv: {
      power: false,
      volume: 35,
      muted: false,
      channelIndex: 0,
      channels: [
        { number: 101, name: "DD News", category: "News" },
        { number: 108, name: "Sanskar TV", category: "Devotional" },
        { number: 115, name: "Classic Cinema", category: "Movies" },
        { number: 122, name: "Health & Yoga", category: "Wellness" },
        { number: 130, name: "DD Sports", category: "Sports" }
      ]
    },
    cities: [
      { id: "kolkata", name: "Kolkata", lat: 22.5726, lon: 88.3639 },
      { id: "delhi", name: "New Delhi", lat: 28.6139, lon: 77.209 },
      { id: "mumbai", name: "Mumbai", lat: 19.076, lon: 72.8777 },
      { id: "bengaluru", name: "Bengaluru", lat: 12.9716, lon: 77.5946 },
      { id: "chennai", name: "Chennai", lat: 13.0827, lon: 80.2707 },
      { id: "hyderabad", name: "Hyderabad", lat: 17.385, lon: 78.4867 }
    ],
    phoneApps: [
      { id: "phone", name: "Phone Dialer", icon: "📞", url: "tel:", note: "Opens phone dialer" },
      { id: "whatsapp", name: "WhatsApp", icon: "💬", url: "https://wa.me/", note: "Opens WhatsApp messaging" },
      { id: "youtube", name: "YouTube", icon: "▶️", url: "https://www.youtube.com/", note: "Opens YouTube videos" },
      { id: "maps", name: "Google Maps", icon: "🗺️", url: "https://maps.google.com/", note: "Opens navigation maps" },
      { id: "camera", name: "Camera Preview", icon: "📷", action: "camera", note: "Tests camera preview in browser" },
      { id: "clock", name: "Alarms & Time", icon: "⏰", action: "speakTime", note: "Speaks current time & date" }
    ]
  };
})(window);
