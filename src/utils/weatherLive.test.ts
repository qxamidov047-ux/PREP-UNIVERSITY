import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WEATHER_CITY_COORDS,
  buildOpenMeteoForecastUrl,
  mapWmoCodeToWeatherMeta,
  parseOpenMeteoResponse,
} from './weatherLive';

test('buildOpenMeteoForecastUrl builds valid forecast endpoint for Tashkent fallback', () => {
  const url = buildOpenMeteoForecastUrl(
    WEATHER_CITY_COORDS.tashkent.lat,
    WEATHER_CITY_COORDS.tashkent.lon,
  );
  assert.ok(url.startsWith('https://api.open-meteo.com/v1/forecast?'));
  assert.ok(url.includes('41.2995'));
  assert.ok(url.includes('69.2401'));
  assert.ok(url.includes('wind_speed_10m'));
});

test('mapWmoCodeToWeatherMeta maps clear, cloudy, and storm WMO codes cleanly', () => {
  assert.equal(mapWmoCodeToWeatherMeta(0, true).icon, 'sun');
  assert.equal(mapWmoCodeToWeatherMeta(0, false).icon, 'moon');
  assert.equal(mapWmoCodeToWeatherMeta(3, true).icon, 'cloud-sun');
  assert.equal(mapWmoCodeToWeatherMeta(95, true).condition.en, 'Storm');
});

test('parseOpenMeteoResponse validates live weather JSON and rejects invalid payloads', () => {
  assert.equal(parseOpenMeteoResponse(null), null);
  assert.equal(parseOpenMeteoResponse({}), null);

  const parsed = parseOpenMeteoResponse(
    {
      current: {
        temperature_2m: 14.6,
        wind_speed_10m: 11.4,
        relative_humidity_2m: 58.2,
        weather_code: 2,
        is_day: 1,
      },
      daily: {
        time: ['2026-12-12', '2026-12-13'],
        temperature_2m_max: [16.2, 13.8],
        temperature_2m_min: [4.1, 2.5],
        weather_code: [2, 61],
      },
    },
    { uz: 'Toshkent', en: 'Tashkent', ru: 'Ташкент' },
  );

  assert.ok(parsed);
  assert.equal(parsed.tempC, 15);
  assert.equal(parsed.windKmh, 11);
  assert.equal(parsed.humidityPct, 58);
  assert.equal(parsed.highC, 16);
  assert.equal(parsed.lowC, 4);
  assert.equal(parsed.isLive, true);
  assert.equal(parsed.dailyForecast?.length, 2);
});
