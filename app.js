const API_KEY = "your-key-here";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const form = document.querySelector("#search-form");
const cityInput = document.querySelector("#city");
const submitButton = document.querySelector("#submit");
const statusEl = document.querySelector("#status");
const resultEl = document.querySelector("#result");

function setState(state, value = "") {
  statusEl.dataset.state = state;
  resultEl.hidden = state !== "success";
  submitButton.disabled = state === "loading";
  submitButton.querySelector("span").textContent =
    state === "loading" ? "Loading..." : "Get weather";

  if (state === "loading") {
    statusEl.textContent = `Looking up the weather for ${value}...`;
  } else if (state === "error") {
    statusEl.textContent = value;
  } else {
    statusEl.textContent = "";
  }
}

async function fetchWeather(city) {
  const params = new URLSearchParams({
    q: city,
    units: "metric",
    appid: API_KEY,
  });
  const response = await fetch(`${BASE_URL}?${params}`);

  if (response.status === 404) {
    throw new Error("We could not find that city. Check the spelling.");
  }
  if (response.status === 401 && API_KEY === "your-key-here") {
    throw new Error("Add your OpenWeather API key in app.js to get started.");
  }
  if (!response.ok) {
    throw new Error("The weather service is unavailable. Try again shortly.");
  }

  return response.json();
}

function getWeatherIcon(conditionId) {
  if (conditionId >= 200 && conditionId < 300) return "⛈";
  if (conditionId >= 300 && conditionId < 600) return "🌧";
  if (conditionId >= 600 && conditionId < 700) return "❄";
  if (conditionId >= 700 && conditionId < 800) return "🌫";
  if (conditionId === 800) return "☀";
  if (conditionId > 800) return "☁";
  return "";
}

function renderWeather(data) {
  document.querySelector("#place").textContent =
    `${data.name}, ${data.sys.country}`;
  document.querySelector("#temp").textContent =
    `${Math.round(data.main.temp)}°C, feels like ${Math.round(data.main.feels_like)}°C`;
  document.querySelector("#description").textContent =
    data.weather[0].description;
  document.querySelector("#weather-icon").textContent = getWeatherIcon(
    data.weather[0].id,
  );

  const details = document.querySelector("#details");
  const rows = [
    ["Humidity", `${data.main.humidity}%`],
    ["Wind", `${data.wind.speed} m/s`],
    ["Pressure", `${data.main.pressure} hPa`],
  ];

  details.replaceChildren(
    ...rows.map(([label, value]) => {
      const item = document.createElement("li");
      item.textContent = `${label}: ${value}`;
      return item;
    }),
  );
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  setState("loading", city);
  try {
    const data = await fetchWeather(city);
    renderWeather(data);
    setState("success");
    localStorage.setItem("lastCity", city);
  } catch (error) {
    setState("error", error.message);
  }
});

const lastCity = localStorage.getItem("lastCity");
if (lastCity) {
  cityInput.value = lastCity;
  form.requestSubmit();
}

// Service worker registration
