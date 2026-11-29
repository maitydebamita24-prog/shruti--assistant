/**
 * Optional zero-dependency Node.js server & API proxy for SHRUTI.
 * Serves static files and optionally proxies OpenWeatherMap / GNews using .env keys.
 */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

async function handleWeatherApi(reqUrl, res) {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return sendJson(res, 404, { error: "OPENWEATHER_API_KEY not configured; using Open-Meteo client fallback." });
  }
  const lat = reqUrl.searchParams.get("lat") || "22.5726";
  const lon = reqUrl.searchParams.get("lon") || "88.3639";
  try {
    const upstream = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&units=metric&appid=${encodeURIComponent(apiKey)}`
    );
    const data = await upstream.json();
    return sendJson(res, 200, {
      temperature: data.main && data.main.temp,
      humidity: data.main && data.main.humidity,
      wind: data.wind && data.wind.speed ? Math.round(data.wind.speed * 3.6) : 0,
      condition: data.weather && data.weather[0] ? data.weather[0].description : "Clear",
      source: "OpenWeatherMap API"
    });
  } catch (err) {
    return sendJson(res, 502, { error: "Weather proxy failed" });
  }
}

async function handleNewsApi(res) {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey) {
    return sendJson(res, 404, { error: "NEWS_API_KEY not configured; using built-in briefing." });
  }
  try {
    const provider = (process.env.NEWS_API_PROVIDER || "gnews").toLowerCase();
    const endpoint = provider === "newsapi"
      ? `https://newsapi.org/v2/top-headlines?country=in&pageSize=4&apiKey=${encodeURIComponent(apiKey)}`
      : `https://gnews.io/api/v4/top-headlines?country=in&lang=en&max=4&apikey=${encodeURIComponent(apiKey)}`;
    const upstream = await fetch(endpoint);
    const data = await upstream.json();
    const articles = (data.articles || []).map((a) => ({
      title: a.title,
      summary: a.description || "Tap to read full coverage.",
      category: "Live Headline"
    }));
    return sendJson(res, 200, { articles, source: provider.toUpperCase() });
  } catch (err) {
    return sendJson(res, 502, { error: "News proxy failed" });
  }
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);
  if (reqUrl.pathname === "/api/weather") return handleWeatherApi(reqUrl, res);
  if (reqUrl.pathname === "/api/news") return handleNewsApi(res);

  let relPath = decodeURIComponent(reqUrl.pathname);
  if (relPath === "/") relPath = "/index.html";
  const safePath = path.normalize(path.join(ROOT, relPath));
  if (!safePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(safePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end("Not Found");
    }
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
});

server.listen(PORT, () => {
  console.log(`SHRUTI server running at http://localhost:${PORT}`);
});
