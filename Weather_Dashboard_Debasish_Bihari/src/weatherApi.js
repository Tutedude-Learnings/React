const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

const CURRENT_FIELDS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'weather_code',
  'wind_speed_10m',
];

const WEATHER_CODES = {
  0: ['Clear sky', 'clear'],
  1: ['Mainly clear', 'clear'],
  2: ['Partly cloudy', 'cloud'],
  3: ['Overcast', 'cloud'],
  45: ['Fog', 'fog'],
  48: ['Rime fog', 'fog'],
  51: ['Light drizzle', 'rain'],
  53: ['Moderate drizzle', 'rain'],
  55: ['Dense drizzle', 'rain'],
  56: ['Light freezing drizzle', 'rain'],
  57: ['Dense freezing drizzle', 'rain'],
  61: ['Light rain', 'rain'],
  63: ['Moderate rain', 'rain'],
  65: ['Heavy rain', 'rain'],
  66: ['Light freezing rain', 'rain'],
  67: ['Heavy freezing rain', 'rain'],
  71: ['Light snowfall', 'snow'],
  73: ['Moderate snowfall', 'snow'],
  75: ['Heavy snowfall', 'snow'],
  77: ['Snow grains', 'snow'],
  80: ['Light rain showers', 'rain'],
  81: ['Moderate rain showers', 'rain'],
  82: ['Violent rain showers', 'rain'],
  85: ['Light snow showers', 'snow'],
  86: ['Heavy snow showers', 'snow'],
  95: ['Thunderstorm', 'storm'],
  96: ['Thunderstorm with light hail', 'storm'],
  97: ['Heavy thunderstorm', 'storm'],
  99: ['Thunderstorm with heavy hail', 'storm'],
};

async function getJson(endpoint, params, signal) {
  const query = new URLSearchParams(params);
  const response = await fetch(`${endpoint}?${query}`, { signal });

  if (!response.ok) {
    throw new Error(`Weather request failed with status ${response.status}.`);
  }

  const data = await response.json();
  if (data?.error === true) {
    throw new Error('The weather service returned an error.');
  }

  return data;
}

export async function fetchWeather(city, signal) {
  const { results = [] } = await getJson(GEOCODING_URL, {
    name: city,
    count: '5',
    language: 'en',
  }, signal);

  if (!Array.isArray(results)) {
    throw new Error('The weather service returned an invalid location response.');
  }

  if (results.length === 0) {
    const error = new Error(`No city found for “${city}”.`);
    error.kind = 'not-found';
    throw error;
  }

  const places = results.filter((location) => (
    typeof location?.name === 'string' && location.name.trim() &&
    Number.isFinite(location.latitude) && Math.abs(location.latitude) <= 90 &&
    Number.isFinite(location.longitude) && Math.abs(location.longitude) <= 180
  ));

  if (places.length === 0) {
    throw new Error('The weather service returned an incomplete location.');
  }

  const cityName = city.toLowerCase();
  const place = places.find((location) => location.name.toLowerCase() === cityName)
    ?? places[0];

  const forecast = await getJson(FORECAST_URL, {
    latitude: place.latitude,
    longitude: place.longitude,
    current: CURRENT_FIELDS.join(','),
    timezone: 'auto',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
  }, signal);

  const {
    temperature_2m: temperature,
    apparent_temperature: feelsLike,
    relative_humidity_2m: humidity,
    wind_speed_10m: windSpeed,
    weather_code: code,
    is_day: day,
    time,
  } = forecast.current ?? {};

  if (![temperature, feelsLike, humidity, windSpeed].every(Number.isFinite) ||
    (day !== 0 && day !== 1) || typeof time !== 'string' || !time) {
    throw new Error('The weather service returned incomplete current conditions.');
  }

  const description = Number.isInteger(code) ? WEATHER_CODES[code] : undefined;
  const [condition, icon] = description ?? ['Unknown conditions', 'unknown'];

  return {
    name: place.name,
    region: place.admin1 ?? '',
    country: place.country ?? '',
    temperature,
    feelsLike,
    humidity,
    windSpeed,
    condition,
    icon,
    isDay: day === 1,
    time,
  };
}
