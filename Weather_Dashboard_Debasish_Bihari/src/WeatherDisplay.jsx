import './weather-display.css';

const skyImage = `${import.meta.env.BASE_URL}images/weather-sky.webp`;
const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
const localTimeFormat = new Intl.DateTimeFormat('en', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});

const cloud = 'M6.7 17a3.7 3.7 0 0 1-.2-7.4 5.4 5.4 0 0 1 10.4 1.1 3.2 3.2 0 1 1 .9 6.3H6.7Z';
const iconPaths = {
  clear: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19" /></>,
  moon: <path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5a8.7 8.7 0 1 0 11.7 11.7Z" />,
  cloud: <path d={cloud} />,
  fog: <path d="M5 9h14M3 13h15M7 17h14" />,
  rain: <path d="M6.7 14.5a3.2 3.2 0 0 1-.2-6.4 5.2 5.2 0 0 1 10 .7 2.9 2.9 0 1 1 .9 5.7H6.7Zm1.2 2.9-1 3m5.7-3-1 3m5.7-3-1 3" />,
  snow: <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.6 4.5 12 7l2.4-2.5m0 15L12 17l-2.4 2.5" />,
  storm: <path d="M8 15H6.7a3.3 3.3 0 0 1-.2-6.6 5.2 5.2 0 0 1 10 .7 3 3 0 1 1 .9 5.9H16m-3.5-1.6-3.2 4h3.2L11.2 22" />,
  unknown: <><circle cx="12" cy="12" r="9" /><path d="M9.4 8.7a2.6 2.6 0 1 1 3.8 2.3c-1 .5-1.2.9-1.2 1.8m0 3.4h.01" /></>,
  thermometer: <path d="M10 13.8V6a2 2 0 0 1 4 0v7.8a4 4 0 1 1-4 0Zm2-6v9.7" />,
  humidity: <path d="M12 3c2.5 4 5.8 6.7 5.8 10.3a5.8 5.8 0 0 1-11.6 0C6.2 9.7 9.5 7 12 3Zm-2.3 11.2A2.4 2.4 0 0 0 12 17" />,
  wind: <path d="M3 8h12a2 2 0 1 0-2-2M3 12h15a2 2 0 1 1-2 2M3 16h8a2 2 0 1 1-2 2" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3.2 1.8" /></>,
};

const metricDefinitions = [
  { key: 'feelsLike', label: 'Feels like', icon: 'thermometer', unit: '°C' },
  { key: 'humidity', label: 'Humidity', icon: 'humidity', unit: '%' },
  { key: 'windSpeed', label: 'Wind speed', icon: 'wind', unit: ' km/h' },
];

function WeatherIcon({ name, isDay = true }) {
  const icon = name === 'clear' && !isDay ? 'moon' : name;
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[icon] ?? iconPaths.unknown}
    </svg>
  );
}

function MetricCards({ weather }) {
  return (
    <dl className="weather-display__metrics" aria-hidden={weather ? undefined : true}>
      {metricDefinitions.map(({ key, label, icon, unit }) => (
        <div className="weather-display__metric" key={key}>
          <dt>
            <span className="weather-display__metric-icon"><WeatherIcon name={icon} /></span>
            {label}
          </dt>
          {weather
            ? <dd>{numberFormat.format(weather[key])}<span>{unit}</span></dd>
            : <dd className="weather-display__metric-placeholder" />}
        </div>
      ))}
    </dl>
  );
}

function CurrentConditions({ weather }) {
  const area = [...new Set([weather.region, weather.country].filter((place) => place && place !== weather.name))].join(', ');
  // The forecast provides a local wall clock, so format its fields without a timezone conversion.
  const localTime = new Date(`${weather.time}Z`);
  const timeLabel = Number.isNaN(localTime.valueOf()) ? weather.time : localTimeFormat.format(localTime);

  return (
    <div className="weather-display__hero">
      <div className="weather-display__current">
        <h2>{weather.name}</h2>
        {area && <p className="weather-display__area">{area}</p>}
        <div className="weather-display__conditions">
          <p className="weather-display__temperature">{numberFormat.format(weather.temperature)}<span>°C</span></p>
          <div className="weather-display__condition">
            <WeatherIcon name={weather.icon} isDay={weather.isDay} />
            <p>{weather.condition}</p>
          </div>
        </div>
        {timeLabel && (
          <p className="weather-display__time">
            <WeatherIcon name="clock" />
            <span>Local time</span>
            <time dateTime={weather.time}>{timeLabel}</time>
          </p>
        )}
      </div>
    </div>
  );
}

function LoadingWeather({ label }) {
  return (
    <>
      <div className="weather-display__hero">
        <div className="weather-display__current">
          <p className="weather-display__loading-title" aria-hidden="true">{label}</p>
          <div className="weather-display__loading-placeholders" aria-hidden="true">
            <div />
            <div />
          </div>
        </div>
      </div>
      <MetricCards />
    </>
  );
}

function WeatherError({ error, onRetry }) {
  const notFound = error?.kind === 'not-found';
  return (
    <div className="weather-display__error">
      <span className="weather-display__error-icon"><WeatherIcon name="unknown" /></span>
      <div>
        <div role="alert">
          <h2>{notFound ? 'City not found' : 'Weather unavailable'}</h2>
          <p>{error?.message || 'Weather data could not be loaded.'}</p>
          {notFound && <p>Check the spelling or try a nearby city.</p>}
        </div>
        {!notFound && <button type="button" onClick={onRetry}>Retry</button>}
      </div>
    </div>
  );
}

export default function WeatherDisplay({ city, status, weather, error, onRetry }) {
  const loadingLabel = `Loading weather for ${city}…`;
  const announcement = status === 'loading'
    ? loadingLabel
    : weather && `Weather loaded for ${weather.name}.`;

  return (
    <section className="weather-display" aria-label="Weather results" style={{ '--weather-sky': `url("${skyImage}")` }}>
      <p className="weather-display__announcement" role="status">{announcement}</p>
      {status === 'loading' && <LoadingWeather label={loadingLabel} />}
      {status === 'success' && weather && <><CurrentConditions weather={weather} /><MetricCards weather={weather} /></>}
      {status === 'error' && <WeatherError error={error} onRetry={onRetry} />}
    </section>
  );
}
