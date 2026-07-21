import { WeatherData } from "@/types/Weather";

export async function fetchWeather(city: string): Promise<WeatherData> {
  const res = await fetch(
    `/api/forecast?q=${encodeURIComponent(
      city,
    )}&units=metric&appid=${process.env.NEXT_PUBLIC_API_KEY}`,
  );
  if (!res.ok) throw new Error("Failed to fetch weather");
  return res.json();
}
