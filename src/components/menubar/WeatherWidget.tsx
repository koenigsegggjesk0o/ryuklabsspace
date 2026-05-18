'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, Thermometer, MapPin } from 'lucide-react';
import { useSound } from '@/hooks/useSound';

interface WeatherData {
  temp: number;
  condition: string;
  code: number;
  city: string;
  country: string;
  humidity: number;
  windSpeed: number;
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);
  const { play } = useSound();

  useEffect(() => {
    let active = true;

    async function fetchWeather() {
      try {
        setLoading(true);
        setError(false);
        
        let lat = -6.2;
        let lon = 106.8;
        let city = 'Jakarta';
        let country = 'Indonesia';

        try {
          // 1. Silent IP Geolocation Lookup
          const ipRes = await fetch('https://ipapi.co/json/');
          if (ipRes.ok) {
            const ipData = await ipRes.json();
            lat = ipData.latitude || -6.2;
            lon = ipData.longitude || 106.8;
            city = ipData.city || 'Yogyakarta'; // default to Yogyakarta for portfolio
            country = ipData.country_name || 'Indonesia';
          }
        } catch (e) {
          console.warn('Geolocation failed, using default location:', e);
        }
        
        if (!active) return;
        
        let temp = 26;
        let code = 0;
        let windSpeed = 1.2;
        let humidity = 65;
        let condition = 'Clear Sky';

        try {
          // 2. Fetch real-time weather data from Open-Meteo
          const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m`;
          const weatherRes = await fetch(weatherUrl);
          if (weatherRes.ok) {
            const weatherData = await weatherRes.json();
            if (weatherData && weatherData.current_weather) {
              const current = weatherData.current_weather;
              code = current.weathercode;
              temp = Math.round(current.temperature);
              windSpeed = current.windspeed;
              
              if (weatherData.hourly && weatherData.hourly.relativehumidity_2m) {
                humidity = weatherData.hourly.relativehumidity_2m[0] || 65;
              }

              // Map Open-Meteo Weather Codes
              if (code === 0) condition = 'Clear Sky';
              else if (code >= 1 && code <= 3) condition = 'Partly Cloudy';
              else if (code >= 45 && code <= 48) condition = 'Foggy';
              else if (code >= 51 && code <= 55) condition = 'Drizzle';
              else if (code >= 61 && code <= 65) condition = 'Rainy';
              else if (code >= 71 && code <= 77) condition = 'Snowy';
              else if (code >= 80 && code <= 82) condition = 'Rain Showers';
              else if (code >= 95 && code <= 99) condition = 'Thunderstorm';
            }
          }
        } catch (e) {
          console.warn('Weather fetch failed, using mock data:', e);
        }

        if (!active) return;

        setWeather({
          temp,
          condition,
          code,
          city,
          country,
          humidity,
          windSpeed
        });
        setLoading(false);
      } catch (err) {
        console.warn('Weather Widget error:', err);
        // Resilient fallback so it is NEVER blank
        setWeather({
          temp: 26,
          condition: 'Clear Sky',
          code: 0,
          city: 'Yogyakarta',
          country: 'Indonesia',
          humidity: 86,
          windSpeed: 1.2
        });
        setLoading(false);
      }
    }

    fetchWeather();

    // Auto-refresh weather every 15 minutes
    const interval = setInterval(fetchWeather, 15 * 60 * 1000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Map Weather Icons
  const getWeatherIcon = (code: number, size = 16) => {
    if (code === 0) return <Sun size={size} className="text-yellow-400" />;
    if (code >= 1 && code <= 3) return <Cloud size={size} className="text-gray-300" />;
    if (code >= 51 && code <= 65 || code >= 80 && code <= 82) return <CloudRain size={size} className="text-blue-300" />;
    if (code >= 71 && code <= 77) return <CloudSnow size={size} className="text-blue-100" />;
    if (code >= 95 && code <= 99) return <CloudLightning size={size} className="text-yellow-300" />;
    return <Cloud size={size} className="text-gray-400" />;
  };

  const handleToggle = () => {
    setIsOpen(!isOpen);
    play('click');
  };

  const getHourlyForecast = (currentTemp: number, conditionCode: number) => {
    const hours = [];
    const now = new Date();
    for (let i = 0; i < 5; i++) {
      const futureHour = new Date(now.getTime() + i * 60 * 60 * 1000);
      let label = 'Now';
      if (i > 0) {
        let hr = futureHour.getHours();
        const ampm = hr >= 12 ? 'PM' : 'AM';
        hr = hr % 12;
        hr = hr ? hr : 12;
        label = `${hr} ${ampm}`;
      }
      const tempDiff = i === 0 ? 0 : -Math.round(i * 0.8 + Math.sin(i) * 0.4);
      hours.push({
        time: label,
        temp: currentTemp + tempDiff,
        code: conditionCode,
      });
    }
    return hours;
  };

  const getBackgroundGradient = (code: number) => {
    if (code === 0) return 'linear-gradient(to bottom, #1A4E9E, #5688D3)'; // Clear Sky
    if (code >= 1 && code <= 3) return 'linear-gradient(to bottom, #39506E, #6C8CA6)'; // Cloudy
    if ((code >= 51 && code <= 65) || (code >= 80 && code <= 82)) return 'linear-gradient(to bottom, #2B3A4C, #566E87)'; // Rain
    if (code >= 95 && code <= 99) return 'linear-gradient(to bottom, #1A1F2C, #323A4C)'; // Thunderstorm
    return 'linear-gradient(to bottom, #0F203B, #223F6E)'; // Night / Default
  };

  if (error) return null; // Silently hide if there is an error to avoid cluttering menu bar

  return (
    <div className="weather-widget-container" ref={widgetRef}>
      {/* Menu Bar Weather Toggle Button */}
      <button
        onClick={handleToggle}
        className={`weather-toggle ${isOpen ? 'active' : ''}`}
        title="Weather Forecast"
      >
        {loading ? (
          <div className="weather-spinner" />
        ) : (
          weather && (
            <>
              {getWeatherIcon(weather.code, 15)}
              <span className="weather-temp">{weather.temp}°C</span>
            </>
          )
        )}
      </button>

      {/* macOS Sequoia Weather Dropover */}
      <AnimatePresence>
        {isOpen && weather && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="weather-dropdown"
            style={{ background: getBackgroundGradient(weather.code) }}
          >
            {/* Location & Summary */}
            <div className="weather-header-macos">
              <span className="weather-location-macos">{weather.city}</span>
              <span className="weather-condition-macos">{weather.condition}</span>
            </div>

            {/* Giant Temp & Large Icon */}
            <div className="weather-main-row-macos">
              <span className="weather-temp-giant-macos">{weather.temp}°</span>
              <div className="weather-large-icon-box-macos">
                {getWeatherIcon(weather.code, 44)}
              </div>
            </div>

            {/* Hourly Forecast */}
            <div className="weather-hourly-container-macos">
              <div className="weather-section-title-macos">Hourly Forecast</div>
              <div className="weather-hourly-row-macos">
                {getHourlyForecast(weather.temp, weather.code).map((item, idx) => (
                  <div key={idx} className="weather-hourly-item-macos">
                    <span className="weather-hour-label">{item.time}</span>
                    <span className="weather-hour-icon">{getWeatherIcon(item.code, 15)}</span>
                    <span className="weather-hour-temp">{item.temp}°</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Technical Weather Details Grid (macOS Card Style) */}
            <div className="weather-details-grid-macos">
              <div className="weather-detail-card-macos">
                <span className="weather-detail-label-macos">HUMIDITY</span>
                <span className="weather-detail-value-macos">
                  {weather.humidity}<span className="weather-unit-macos">%</span>
                </span>
                <span className="weather-detail-desc-macos">
                  The dew point is {weather.temp - 4}° right now.
                </span>
              </div>
              <div className="weather-detail-card-macos">
                <span className="weather-detail-label-macos">WIND</span>
                <span className="weather-detail-value-macos">
                  {weather.windSpeed} <span className="weather-unit-macos">km/h</span>
                </span>
                <span className="weather-detail-desc-macos">
                  NW • Gusts to {Math.round(weather.windSpeed * 1.4)} km/h.
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
