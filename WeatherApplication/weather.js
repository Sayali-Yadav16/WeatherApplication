const input = document.getElementById("cityInput");
const search = document.getElementById("weatherButton");
const weatherBox = document.getElementById("weatherBox");
const body = document.body;

const API_KEY = "66c084ba7f2e41e2957172945262306";
const API_URL = "http://api.weatherapi.com/v1/current.json";

// Professional weather icons
const weatherIcons = {
  "clear": "☀️",
  "sunny": "☀️",
  "partly cloudy": "⛅",
  "cloudy": "☁️",
  "overcast": "☁️",
  "mist": "🌫️",
  "rain": "🌧️",
  "heavy rain": "⛈️",
  "thunderstorm": "⛈️",
  "sleet": "🌨️",
  "snow": "❄️",
  "blizzard": "❄️",
  "drizzle": "🌦️"
};

function getWeatherIcon(condition) {
  const lowerCondition = condition.toLowerCase();
  for (let key in weatherIcons) {
    if (lowerCondition.includes(key)) {
      return weatherIcons[key];
    }
  }
  return "🌤️";
}

function setWeatherTheme(condition) {
  const lowerCondition = condition.toLowerCase();
  
  if (lowerCondition.includes("rain") || lowerCondition.includes("sleet") || lowerCondition.includes("drizzle")) {
    body.className = "rainy-bg";
  } else if (lowerCondition.includes("cloud") || lowerCondition.includes("overcast") || lowerCondition.includes("mist")) {
    body.className = "cloudy-bg";
  } else if (lowerCondition.includes("clear") || lowerCondition.includes("sunny")) {
    body.className = "sunny-bg";
  }
}

function showLoading() {
  weatherBox.innerHTML = '<div class="loading-spinner"></div><p class="loading">Fetching weather data...</p>';
}

function showError(message) {
  weatherBox.innerHTML = `<div class="error-message">❌ ${message}</div>`;
  body.className = "";
}

function getLocalTime(utcOffset) {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const localTime = new Date(utc + 3600000 * utcOffset);
  return localTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function getLiveDateTime() {
  const now = new Date();
  const date = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  return { date, time };
}

function displayLiveDateTime() {
  const { date, time } = getLiveDateTime();
  const liveInfo = document.getElementById('liveInfo');
  if (liveInfo) {
    liveInfo.innerHTML = `
      <div class="live-date">📅 ${date}</div>
      <div class="live-time"><span class="time-dot"></span> ${time}</div>
    `;
  }
  setTimeout(displayLiveDateTime, 1000); // Update every second
}

function displayWeather(data) {
  const current = data.current;
  const location = data.location;
  
  const icon = getWeatherIcon(current.condition.text);
  setWeatherTheme(current.condition.text);
  const localTime = getLocalTime(location.tz_offset);
  
  const html = `
    <div id="liveInfo" class="live-info"></div>
    
    <span class="weather-icon">${icon}</span>
    
    <div class="city-info">
      <div class="city-name">${location.name}, ${location.country}</div>
      <div class="current-time">${localTime}</div>
    </div>

    <div class="temperature-display">
      <div class="temperature">${current.temp_c}°</div>
      <div class="condition">${current.condition.text}</div>
      <div class="feels-like">Feels like ${current.feelslike_c}°C</div>
    </div>

    <div class="divider"></div>

    <div class="weather-details">
      <div class="detail-card">
        <div class="detail-icon">💧</div>
        <div class="detail-label">Humidity</div>
        <div class="detail-value">${current.humidity}%</div>
      </div>
      <div class="detail-card">
        <div class="detail-icon">💨</div>
        <div class="detail-label">Wind Speed</div>
        <div class="detail-value">${current.wind_kph} km/h</div>
      </div>
      <div class="detail-card">
        <div class="detail-icon">🌡️</div>
        <div class="detail-label">Pressure</div>
        <div class="detail-value">${current.pressure_mb} mb</div>
      </div>
      <div class="detail-card">
        <div class="detail-icon">👁️</div>
        <div class="detail-label">Visibility</div>
        <div class="detail-value">${current.vis_km} km</div>
      </div>
    </div>
  `;
  
  weatherBox.innerHTML = html;
  displayLiveDateTime(); // Start live date/time update
}

async function fetchWeather(city) {
  if (city.trim() === "") {
    showError("Please enter a city name!");
    return;
  }

  showLoading();

  try {
    const response = await fetch(`${API_URL}?key=${API_KEY}&q=${city}&aqi=no`);
    
    if (!response.ok) {
      throw new Error("City not found. Please try another city.");
    }

    const data = await response.json();
    displayWeather(data);
  } catch (error) {
    showError(error.message || "Failed to fetch weather data. Please try again.");
    console.error("Weather fetch error:", error);
  }
}

search.addEventListener('click', () => {
  fetchWeather(input.value);
});

input.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    fetchWeather(input.value);
  }
});

// Initialize live date/time on load
window.addEventListener('load', () => {
  displayLiveDateTime();
});