'use client';

import { WeatherBackground } from "@/components/WeatherBackground";
import { WeatherDashboard } from "@/components/WeatherDashboard";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden font-sans text-white">
      <WeatherBackground />
      <WeatherDashboard />
    </main>
  );
}
