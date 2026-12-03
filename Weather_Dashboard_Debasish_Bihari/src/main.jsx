import { StrictMode, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import WeatherDisplay from './WeatherDisplay.jsx'
import { useWeather } from './useWeather.js'
import './app.css'

function WeatherSearch({ onSearch, inputRef }) {
  function submitCity(event) {
    event.preventDefault()
    const input = event.currentTarget.elements.city
    const city = input.value.trim()

    if (city.length < 2) {
      input.setCustomValidity('Enter a city name with at least two characters.')
      input.reportValidity()
      return
    }

    onSearch(city)
  }

  return (
    <form className="weather-search" role="search" aria-label="Find city weather" onSubmit={submitCity}>
      <label htmlFor="weather-city">City</label>
      <div className="weather-search-controls">
        <div className="weather-city-field">
          <span className="weather-search-mark" aria-hidden="true" />
          <input
            ref={inputRef}
            id="weather-city"
            name="city"
            type="search"
            placeholder="Search a city, e.g. London"
            minLength={2}
            maxLength={100}
            autoComplete="off"
            onInput={(event) => event.currentTarget.setCustomValidity('')}
            required
          />
        </div>
        <button type="submit">Get Weather</button>
      </div>
    </form>
  )
}

function App() {
  const { city, status, weather, error, searchCity, retry } = useWeather()
  const resolvedCity = weather?.name
  const cityInput = useRef(null)

  useEffect(() => {
    if (!resolvedCity) return

    const previousTitle = document.title
    document.title = `${resolvedCity} weather | Weather Dashboard`
    return () => {
      document.title = previousTitle
    }
  }, [resolvedCity])

  function retryWeather() {
    cityInput.current.focus()
    retry()
  }

  return (
    <main className="weather-shell">
      <header className="weather-heading">
        <div className="weather-title">
          <span className="weather-brand-mark" aria-hidden="true" />
          <h1>Weather Dashboard</h1>
        </div>
        <span className="weather-author">Debasish Bihari</span>
      </header>

      <WeatherSearch onSearch={searchCity} inputRef={cityInput} />
      <WeatherDisplay city={city} status={status} weather={weather} error={error} onRetry={retryWeather} />

      <footer className="weather-footer">
        <a href="https://open-meteo.com/">Weather data by Open-Meteo</a>
        <a href="https://www.geonames.org/">Location data by GeoNames</a>
      </footer>
    </main>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
