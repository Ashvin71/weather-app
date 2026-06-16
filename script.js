const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const messageEl = document.getElementById('message');
const weatherCard = document.getElementById('weatherCard');

searchBtn.addEventListener('click', getWeather);
cityInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') getWeather();
});

const weatherCodes = {
  0: 'Clear sky',
  1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Freezing fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Dense drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
  80: 'Rain showers', 81: 'Rain showers', 82: 'Violent showers',
  95: 'Thunderstorm', 96: 'Thunderstorm w/ hail', 99: 'Thunderstorm w/ hail'
};

async function getWeather() {
  const city = cityInput.value.trim();
  if (!city) {
    showMessage('Please enter a city name.');
    return;
  }

  showMessage('Loading...');
  weatherCard.classList.add('hidden');

  try {
    // Step 1: Get coordinates for the city (geocoding API - free, no key)
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      showMessage('City not found. Try another name.');
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // Step 2: Get weather for those coordinates
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code`);
    const weatherData = await weatherRes.json();

    displayWeather(weatherData.current, name, country);
    showMessage('');
  } catch (err) {
    showMessage('Something went wrong. Please try again.');
  }
}

function displayWeather(current, city, country) {
  document.getElementById('cityName').textContent = `${city}, ${country}`;
  document.getElementById('description').textContent = weatherCodes[current.weather_code] || 'Unknown';
  document.getElementById('temperature').textContent = `${Math.round(current.temperature_2m)}°C`;
  document.getElementById('humidity').textContent = `${current.relative_humidity_2m}%`;
  document.getElementById('wind').textContent = `${current.wind_speed_10m} km/h`;
  document.getElementById('feelsLike').textContent = `${Math.round(current.apparent_temperature)}°C`;
  weatherCard.classList.remove('hidden');
}

function showMessage(msg) {
  messageEl.textContent = msg;
}
