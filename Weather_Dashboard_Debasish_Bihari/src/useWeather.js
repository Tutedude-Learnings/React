import { useEffect, useState } from 'react';
import { fetchWeather } from './weatherApi.js';

const DEFAULT_CITY = 'Kolkata';

export function useWeather(initialCity = DEFAULT_CITY) {
  const [request, setRequest] = useState(() => ({
    city: initialCity.trim() || DEFAULT_CITY,
  }));
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchWeather(request.city, controller.signal)
      .then((weather) => {
        if (!controller.signal.aborted) {
          setResult({ request, status: 'success', weather, error: null });
        }
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        const failure = error?.kind === 'not-found'
          ? { kind: 'not-found', message: error.message }
          : { kind: 'network', message: 'Weather data is unavailable right now. Please try again.' };
        setResult({ request, status: 'error', weather: null, error: failure });
      });

    return () => controller.abort();
  }, [request]);

  function searchCity(cityName) {
    const city = cityName.trim();
    if (!city) return;

    setRequest((current) => (
      current.city.toLowerCase() === city.toLowerCase() ? current : { city }
    ));
  }

  function retry() {
    setRequest((current) => ({ city: current.city }));
  }

  // Each search or retry owns its result, even when it revisits a previous city.
  const currentResult = result?.request === request ? result : null;

  return {
    city: request.city,
    status: currentResult?.status ?? 'loading',
    weather: currentResult?.weather ?? null,
    error: currentResult?.error ?? null,
    searchCity,
    retry,
  };
}
