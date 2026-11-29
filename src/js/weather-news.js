(function (global) {
  "use strict";

  var Shruti = (global.Shruti = global.Shruti || {});

  var WEATHER_CODES = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Mist and fog",
    51: "Light drizzle",
    61: "Light rain",
    63: "Moderate rain",
    65: "Heavy rain",
    80: "Rain showers",
    95: "Thunderstorm"
  };

  var DEFAULT_NEWS = [
    {
      title: "Morning Hydration & Light Stretching Boost Senior Mobility",
      summary: "Doctors recommend drinking a glass of warm water after waking up and doing 10 minutes of gentle joint stretches.",
      category: "Senior Wellness"
    },
    {
      title: "Digital Healthcare Helplines Expand Multilingual Support",
      summary: "Community telehealth desks now support Hindi, Bengali, Tamil, Telugu, and Marathi voice consultations.",
      category: "Healthcare"
    },
    {
      title: "Weather Advisory: Carry Water & Avoid Peak Afternoon Sun",
      summary: "Health experts advise staying indoors between 12 PM and 3 PM on warm days and keeping emergency numbers handy.",
      category: "Daily Safety"
    },
    {
      title: "Community Walking Clubs Gain Popularity Among Seniors",
      summary: "Neighborhood parks are hosting morning laughter yoga and group walks for active, social aging.",
      category: "Community"
    }
  ];

  var latestWeatherSummary = "Weather has not been loaded yet. Tap Refresh Weather.";
  var latestNewsItems = DEFAULT_NEWS.slice();

  function describeCode(code) {
    return WEATHER_CODES[code] || "Mild weather";
  }

  Shruti.WeatherNews = {
    getLatestWeatherSummary: function () {
      return latestWeatherSummary;
    },
    getLatestNewsSpeech: function () {
      return latestNewsItems.slice(0, 3).map(function (item, i) {
        return "Headline " + (i + 1) + ": " + item.title + ". " + item.summary;
      }).join(" ");
    },
    fetchWeather: function (cityObj, onResult) {
      var city = cityObj || Shruti.CONFIG.cities[0];
      var openMeteoUrl =
        "https://api.open-meteo.com/v1/forecast?latitude=" +
        encodeURIComponent(city.lat) +
        "&longitude=" +
        encodeURIComponent(city.lon) +
        "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto";

      var localApiUrl = "/api/weather?lat=" + encodeURIComponent(city.lat) + "&lon=" + encodeURIComponent(city.lon) + "&city=" + encodeURIComponent(city.name);

      fetch(localApiUrl)
        .then(function (res) {
          if (!res.ok) throw new Error("No proxy");
          return res.json();
        })
        .then(function (proxyData) {
          if (proxyData && proxyData.temperature !== undefined) {
            latestWeatherSummary =
              "In " + city.name + ", it is currently " + Math.round(proxyData.temperature) +
              " degrees Celsius with " + proxyData.condition +
              ", humidity " + proxyData.humidity + "%.";
            onResult({
              city: city.name,
              temp: Math.round(proxyData.temperature),
              humidity: proxyData.humidity,
              wind: proxyData.wind || 8,
              condition: proxyData.condition,
              source: proxyData.source || "Server API"
            });
            return;
          }
          throw new Error("Fallback to Open-Meteo");
        })
        .catch(function () {
          fetch(openMeteoUrl)
            .then(function (res) { return res.json(); })
            .then(function (data) {
              var cur = data && data.current ? data.current : null;
              if (!cur) throw new Error("Empty weather");
              var cond = describeCode(cur.weather_code);
              latestWeatherSummary =
                "In " + city.name + ", it is currently " + Math.round(cur.temperature_2m) +
                " degrees Celsius with " + cond +
                ", humidity " + cur.relative_humidity_2m + "%, and wind speed " +
                Math.round(cur.wind_speed_10m) + " kilometers per hour.";
              onResult({
                city: city.name,
                temp: Math.round(cur.temperature_2m),
                humidity: cur.relative_humidity_2m,
                wind: Math.round(cur.wind_speed_10m),
                condition: cond,
                source: "Open-Meteo Live"
              });
            })
            .catch(function () {
              latestWeatherSummary =
                "Showing offline forecast for " + city.name + ": 28 degrees Celsius, Partly cloudy, humidity 60%.";
              onResult({
                city: city.name,
                temp: 28,
                humidity: 60,
                wind: 9,
                condition: "Partly cloudy (Offline fallback)",
                source: "Offline Fallback"
              });
            });
        });
    },
    fetchNews: function (onResult) {
      fetch("/api/news")
        .then(function (res) {
          if (!res.ok) throw new Error("No news proxy");
          return res.json();
        })
        .then(function (data) {
          if (data && Array.isArray(data.articles) && data.articles.length > 0) {
            latestNewsItems = data.articles;
            onResult(latestNewsItems, data.source || "Live News API");
            return;
          }
          throw new Error("Fallback news");
        })
        .catch(function () {
          latestNewsItems = DEFAULT_NEWS.slice();
          onResult(latestNewsItems, "SHRUTI Daily Briefing");
        });
    }
  };
})(window);
