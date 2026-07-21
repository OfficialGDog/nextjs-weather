import { GeoCodeData, WeatherData } from "@/types/Weather";

export async function fetchWeather(city: string): Promise<WeatherData> {
  const res = await fetch(
    `/api/forecast?q=${encodeURIComponent(
      city,
    )}&units=metric&appid=${process.env.NEXT_PUBLIC_API_KEY}`,
  );
  if (!res.ok) throw new Error("Failed to fetch weather");
  return res.json();
}

export async function searchCities(query: string): Promise<GeoCodeData[]> {
  const res = await fetch(
    `/api/geocode?q=${encodeURIComponent(
      query,
    )}&limit=5&appid=${process.env.NEXT_PUBLIC_API_KEY}`,
  );
  if (!res.ok) throw new Error("Failed to search cities");
  return res.json();
}