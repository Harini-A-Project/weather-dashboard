
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("search-btn");
const statusText = document.getElementById("status");

const weatherIcons = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Foggy", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy Drizzle", "🌧️"],
    61: ["Light Rain", "🌧️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    71: ["Light Snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Rain Showers", "🌧️"],
    82: ["Heavy Showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with Hail", "⛈️"],
    99: ["Thunderstorm with Hail", "⛈️"]
};

function getWeatherInfo(code) {
    return weatherIcons[code] || ["Unknown Conditions", "🌡️"];
}

// Find the city using the Geocoding API
async function findCity(name) {
    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
        encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("The search service is not responding.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude
    };
}

// Get current weather and five-day forecast
async function getWeather(lat, lon) {
    const url =
        "https://api.open-meteo.com/v1/forecast?" +
        "latitude=" + lat +
        "&longitude=" + lon +
        "&current=temperature_2m,apparent_temperature,weather_code" +
        "&daily=temperature_2m_max,temperature_2m_min,weather_code" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load the weather forecast.");
    }

    return await response.json();
}

// Display the weather information
function displayWeather(city, weather) {
    const current = weather.current;
    const daily = weather.daily;

    const currentInfo = getWeatherInfo(current.weather_code);

    document.getElementById("city-name").textContent = city.name;
    document.getElementById("country-name").textContent = city.country;

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    document.getElementById("weather-description").textContent =
        currentInfo[0];

    document.getElementById("weather-icon").textContent =
        currentInfo[1];

    document.getElementById("feels-like").textContent =
        Math.round(current.apparent_temperature) + "°C";

    document.getElementById("max-temp").textContent =
        Math.round(daily.temperature_2m_max[0]) + "°C";

    document.getElementById("min-temp").textContent =
        Math.round(daily.temperature_2m_min[0]) + "°C";

    displayForecast(daily);
}

// Display five-day forecast
function displayForecast(daily) {
    const forecastContainer = document.getElementById("forecast");

    forecastContainer.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {

        const date = new Date(daily.time[i] + "T12:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const info = getWeatherInfo(daily.weather_code[i]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        const dayName = document.createElement("h3");
        dayName.textContent = day;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = info[1];

        const description = document.createElement("p");
        description.textContent = info[0];

        const maxTemp = document.createElement("strong");
        maxTemp.textContent =
            Math.round(daily.temperature_2m_max[i]) + "°C";

        const minTemp = document.createElement("p");
        minTemp.textContent =
            "Min " + Math.round(daily.temperature_2m_min[i]) + "°C";

        card.append(dayName, icon, description, maxTemp, minTemp);

        forecastContainer.appendChild(card);
    }
}

// Search form event
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        statusText.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;
    statusText.textContent = "Loading weather information...";

    try {
        const city = await findCity(cityName);

        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        displayWeather(city, weather);

        statusText.textContent =
            "Weather updated successfully!";

        localStorage.setItem("lastCity", city.name);

    } catch (error) {
        statusText.textContent =
            error.message === "Failed to fetch"
                ? "Network problem. Please check your internet connection."
                : error.message;

    } finally {
        searchBtn.disabled = false;
    }
});

// Load previously searched city
window.addEventListener("DOMContentLoaded", function() {
    const lastCity = localStorage.getItem("lastCity");

    if (lastCity) {
        cityInput.value = lastCity;
        form.requestSubmit();
    }
});
