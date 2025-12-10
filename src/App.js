import React, { useState, useEffect } from "react";

export default function App() {
  const [city, setCity] = useState("");
  const [searchCity, setSearchCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_KEY = "158da1cffa15ee0c2a64fac143a4b95a";

  useEffect(() => {
    if (!searchCity.trim()) return;

    const abortController = new AbortController();

    const fetchWeather = async () => {
      setLoading(true);
      setError(null);
      setWeather(null);

      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          searchCity
        )}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url, {
          method: "GET",
          mode: "cors",
          cache: "no-cache",
          signal: abortController.signal,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          if (response.status === 404) {
            throw new Error(
              "City not found. Please check the spelling and try again."
            );
          } else if (response.status === 401) {
            throw new Error(
              "Invalid API key. Please wait up to 2 hours for activation."
            );
          } else if (response.status === 429) {
            throw new Error("API limit exceeded. Try again later.");
          } else {
            throw new Error(
              errorData.message || "Failed to fetch weather data"
            );
          }
        }

        const data = await response.json();
        if (!abortController.signal.aborted) {
          setWeather(data);
          setCity("");
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        if (
          err.name === "TypeError" ||
          err.message.includes("Failed to fetch")
        ) {
          setError("Network error. Check your internet connection.");
        } else {
          setError(err.message);
        }
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchWeather();
    return () => abortController.abort();
  }, [searchCity, API_KEY]);

  const handleSearch = () => {
    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }
    setSearchCity(city);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  const getWeatherIcon = (condition) => {
    const main = condition?.toLowerCase() || "";
    if (main.includes("rain")) return "🌧️";
    if (main.includes("cloud")) return "☁️";
    if (main.includes("clear")) return "☀️";
    if (main.includes("snow")) return "❄️";
    if (main.includes("thunder")) return "⛈️";
    return "🌤️";
  };

  return (
    <div className="app">
      <div className="container">
        <div className="header">
          <h1>Weather Dashboard</h1>
          <p>Get real-time weather information for any city</p>
        </div>

        <div className="search-box">
          <div className="input-wrapper">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter city name (e.g., London, Tokyo, New York)"
              disabled={loading}
              className="search-input"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading}
            className="search-button"
          >
            {loading ? "⏳ Loading" : "🔍 Search"}
          </button>
        </div>

        {loading && (
          <div className="card loading-card">
            <div className="spinner"></div>
            <p>Fetching weather data...</p>
          </div>
        )}

        {error && !loading && (
          <div className="card error-card">
            <div className="error-icon">⚠️</div>
            <div>
              <h3>Error</h3>
              <p>{error}</p>
            </div>
          </div>
        )}

        {weather && !loading && !error && (
          <div className="weather-card">
            <div className="weather-main">
              <div className="weather-header">
                <div>
                  <h2 className="city-name">
                    {weather.name}, {weather.sys.country}
                  </h2>
                  <p className="weather-description">
                    {weather.weather[0].description}
                  </p>
                </div>
                <div className="weather-icon-large">
                  {getWeatherIcon(weather.weather[0].main)}
                </div>
              </div>
              <div className="temperature">
                {Math.round(weather.main.temp)}°C
              </div>
              <div className="feels-like">
                Feels like {Math.round(weather.main.feels_like)}°C
              </div>
            </div>

            <div className="weather-details">
              <div className="detail-item">
                <div className="detail-icon">💧</div>
                <p className="detail-label">Humidity</p>
                <p className="detail-value">{weather.main.humidity}%</p>
              </div>
              <div className="detail-item">
                <div className="detail-icon">💨</div>
                <p className="detail-label">Wind Speed</p>
                <p className="detail-value">{weather.wind.speed} m/s</p>
              </div>
              <div className="detail-item">
                <div className="detail-icon">🌡️</div>
                <p className="detail-label">Pressure</p>
                <p className="detail-value">{weather.main.pressure} hPa</p>
              </div>
              <div className="detail-item">
                <div className="detail-icon">👁️</div>
                <p className="detail-label">Visibility</p>
                <p className="detail-value">
                  {(weather.visibility / 1000).toFixed(1)} km
                </p>
              </div>
            </div>

            <div className="temp-range">
              <div>
                <span className="temp-label">Min:</span>
                <span className="temp-value">
                  {Math.round(weather.main.temp_min)}°C
                </span>
              </div>
              <div>
                <span className="temp-label">Max:</span>
                <span className="temp-value">
                  {Math.round(weather.main.temp_max)}°C
                </span>
              </div>
            </div>
          </div>
        )}

        {!weather && !loading && !error && (
          <div className="card initial-card">
            <div className="initial-icon">🌤️</div>
            <p className="initial-text">Enter a city name to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}
