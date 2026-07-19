'use client';

import { useQuery } from "@tanstack/react-query";
import type { WeatherData } from "@/types/Weather";
import { WeatherBackground } from "@/components/WeatherBackground";

const CITY = "Newcastle upon Tyne";

async function fetchWeather(city: string): Promise<WeatherData> {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
      city
    )}&units=metric&appid=${process.env.NEXT_PUBLIC_API_KEY}`
  );
  if (!res.ok) throw new Error("Failed to fetch weather");
  return res.json();
}

// Formats a unix timestamp (city-local, already offset by city.timezone) as HH:MM
function formatCityTime(unixSeconds: number, timezoneOffsetSeconds: number) {
  const localMs = (unixSeconds + timezoneOffsetSeconds) * 1000;
  const d = new Date(localMs);
  const hh = d.getUTCHours().toString().padStart(2, "0");
  const mm = d.getUTCMinutes().toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

function SmallWeatherBadge({ id }: { id: number }) {
  if (id === 800) {
    return <span className="text-3xl leading-none">☀️</span>;
  }
  if (id >= 200 && id < 300) {
    return <span className="text-3xl leading-none">⛈️</span>;
  }
  if ((id >= 300 && id < 400) || (id >= 500 && id < 600)) {
    return <span className="text-3xl leading-none">🌧️</span>;
  }
  if (id >= 600 && id < 700) {
    return <span className="text-3xl leading-none">🌨️</span>;
  }
  if (id >= 700 && id < 800) {
    return <span className="text-3xl leading-none">🌫️</span>;
  }
  // clouds, few clouds, etc.
  return <span className="text-3xl leading-none">🌤️</span>;
}

export default function Home() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["weather", CITY],
    queryFn: () => fetchWeather(CITY),
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-400 text-white">
        Loading...
      </div>
    );
  }
  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-400 text-white">
        Error loading weather
      </div>
    );
  }

  const current = data.list[0];
  const conditionId = current.weather[0]?.id ?? 800;
  const mainLabel = current.weather[0]?.main ?? "";
  const description = current.weather[0]?.description ?? "";
  const temp = Math.round(current.main.temp);
  const sunrise = formatCityTime(data.city.sunrise, data.city.timezone);
  const sunset = formatCityTime(data.city.sunset, data.city.timezone);

  return (
    <main className="relative min-h-screen w-full overflow-hidden font-sans text-white">
      <WeatherBackground />
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-[#9aa1ab] via-[#a9b0b9] to-[#c4cad2]" />
      <svg
        className="fixed inset-0 -z-10 h-full w-full opacity-25 blur-md"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect x="600" y="120" width="24" height="560" fill="#e9edf1" />
        <rect x="565" y="230" width="94" height="60" fill="#e9edf1" />
        <circle cx="612" cy="260" r="22" fill="none" stroke="#e9edf1" strokeWidth="6" />
        <polygon points="612,120 596,180 628,180" fill="#e9edf1" />
        <rect x="200" y="640" width="1200" height="14" fill="#e9edf1" />
        {[...Array(24)].map((_, i) => (
          <rect key={i} x={230 + i * 50} y="655" width="10" height="90" fill="#e9edf1" />
        ))}
      </svg>

      {/* Site header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-8 pt-8 sm:px-12">
        <span className="text-lg font-bold tracking-tight drop-shadow-sm">Weathernow</span>
        <nav className="hidden gap-8 text-sm font-medium sm:flex">
          <a className="opacity-80 hover:opacity-100" href="#">
            Today
          </a>
          <a className="opacity-80 hover:opacity-100" href="#">
            Forecast
          </a>
          <a className="opacity-80 hover:opacity-100" href="#">
            Maps
          </a>
        </nav>
      </header>

      {/* Hero content */}
      <main className="mx-auto flex w-full max-w-6xl flex-col px-8 py-16 sm:px-12 sm:py-24">
        <h1 className="max-w-3xl text-6xl font-extrabold leading-[1.05] tracking-tight drop-shadow-sm sm:text-7xl">
          {data.city.name}
        </h1>

        <div className="mt-12 flex flex-wrap items-start justify-between gap-6">
          <span className="text-2xl font-semibold drop-shadow-sm">Today</span>
          <div className="flex items-center gap-2 text-lg font-medium drop-shadow-sm">
            <span>🌤️</span>
            <span>
              {sunrise} {sunset}
            </span>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-6">
            <SmallWeatherBadge id={conditionId} />
            <span className="text-8xl font-extrabold tracking-tight drop-shadow-sm sm:text-9xl">
              {temp}°C
            </span>
        </div>

        <p className="mt-10 text-2xl font-bold capitalize drop-shadow-sm">
          {mainLabel}
          {description && description !== mainLabel.toLowerCase()
            ? `, ${description}`
            : ""}
        </p>
      </main>

      {/* Simple detail strip, gives the page more of a "site" feel below the fold */}
      <section className="mx-auto w-full max-w-6xl px-8 pb-24 sm:px-12">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-sm font-medium opacity-80">Feels like</p>
            <p className="mt-1 text-3xl font-bold">
              {Math.round(current.main.feels_like)}°C
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-sm font-medium opacity-80">Humidity</p>
            <p className="mt-1 text-3xl font-bold">{current.main.humidity}%</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-sm font-medium opacity-80">Wind</p>
            <p className="mt-1 text-3xl font-bold">
              {Math.round(current.wind.speed)} m/s
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <p className="text-sm font-medium opacity-80">Cloud cover</p>
            <p className="mt-1 text-3xl font-bold">{current.clouds.all}%</p>
          </div>
        </div>
      </section>
    </main>
  );
}
