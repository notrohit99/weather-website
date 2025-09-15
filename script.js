// --- IMPORTANT ---
// REPLACE "YOUR_API_KEY" WITH YOUR ACTUAL OPENWEATHERMAP API KEY
const apiKey = "feaa3cc3846f54a0f7c7b3115d332a4a";

// --- DOM Element References ---
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const backgroundVideo = document.getElementById('background-video');

// Current Weather
const cityNameEl = document.getElementById('city-name');
const currentDateEl = document.getElementById('current-date');
const temperatureEl = document.getElementById('temperature');
const weatherIconEl = document.getElementById('weather-icon');
const weatherDescriptionEl = document.getElementById('weather-description');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');

// Forecast
const hourlyForecastContainer = document.getElementById('hourly-forecast');
const dailyForecastContainer = document.getElementById('daily-forecast');


// --- Event Listeners ---
searchBtn.addEventListener('click', () => {
    const city = cityInput.value;
    if (city) {
        getWeather(city);
    }
});

cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        const city = cityInput.value;
        if (city) {
            getWeather(city);
        }
    }
});

// Load weather for a default city on page load
window.addEventListener('DOMContentLoaded', () => {
    getWeather("Delhi");
});

// --- Main Weather Fetching Function ---
async function getWeather(city) {
    try {
        // Step 1: Get coordinates (lat, lon) for the city
        const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`;
        const geoResponse = await fetch(geoUrl);
        if (!geoResponse.ok) throw new Error('City not found.');
        
        const geoData = await geoResponse.json();
        if (geoData.length === 0) {
            alert('City not found. Please try again.');
            return;
        }

        const { lat, lon } = geoData[0];

        // Step 2: Use coordinates to get weather data from One Call API
        const weatherUrl = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&units=metric&exclude=minutely,alerts&appid=${apiKey}`;
        const weatherResponse = await fetch(weatherUrl);
        if (!weatherResponse.ok) throw new Error('Weather data not available.');

        const weatherData = await weatherResponse.json();

        // Step 3: Display all the data
        displayCurrentWeather(weatherData, geoData[0].name);
        displayHourlyForecast(weatherData.hourly);
        displayDailyForecast(weatherData.daily);
        updateBackground(weatherData.current.weather[0]);

    } catch (error) {
        console.error('Error fetching weather data:', error);
        alert(error.message);
    }
}

// --- UI Update Functions ---

function displayCurrentWeather(data, cityName) {
    cityNameEl.textContent = cityName;
    currentDateEl.textContent = new Date(data.current.dt * 1000).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    temperatureEl.textContent = Math.round(data.current.temp);
    weatherDescriptionEl.textContent = data.current.weather[0].description;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${data.current.weather[0].icon}@2x.png`;
    humidityEl.textContent = `${data.current.humidity}%`;
    windSpeedEl.textContent = `${(data.current.wind_speed * 3.6).toFixed(1)} km/h`; // Convert m/s to km/h
}

function displayHourlyForecast(hourlyData) {
    hourlyForecastContainer.innerHTML = ''; // Clear previous forecast
    const next24Hours = hourlyData.slice(1, 25); // Get the next 24 hours

    next24Hours.forEach(hour => {
        const date = new Date(hour.dt * 1000);
        const hourString = date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });

        const hourlyCard = `
            <div class="hourly-card">
                <p>${hourString}</p>
                <img src="https://openweathermap.org/img/wn/${hour.weather[0].icon}.png" alt="icon">
                <p>${Math.round(hour.temp)}°C</p>
            </div>
        `;
        hourlyForecastContainer.innerHTML += hourlyCard;
    });
}


function displayDailyForecast(dailyData) {
    dailyForecastContainer.innerHTML = ''; // Clear previous forecast
    const next6Days = dailyData.slice(1, 7); // Get the next 6 days

    next6Days.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

        const dailyCard = `
            <div class="daily-card">
                <p>${dayName}</p>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="icon">
                <p>${Math.round(day.temp.max)}° / ${Math.round(day.temp.min)}°</p>
            </div>
        `;
        dailyForecastContainer.innerHTML += dailyCard;
    });
}

function updateBackground(weather) {
    const weatherCondition = weather.main.toLowerCase();
    let videoSrc = 'videos/default.mp4'; // Have a default video

    if (weatherCondition.includes('clear')) {
        videoSrc = 'videos/sunny.mp4';
    } else if (weatherCondition.includes('clouds')) {
        videoSrc = 'videos/cloudy.mp4';
    } else if (weatherCondition.includes('rain') || weatherCondition.includes('drizzle')) {
        videoSrc = 'videos/rainy.mp4';
    } else if (weatherCondition.includes('snow')) {
        videoSrc = 'videos/snowy.mp4';
    } else if (weatherCondition.includes('mist') || weatherCondition.includes('fog') || weatherCondition.includes('haze')) {
        videoSrc = 'videos/mist.mp4';
    }
    
    backgroundVideo.src = videoSrc;
}