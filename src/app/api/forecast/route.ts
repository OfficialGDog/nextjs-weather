import { NextRequest, NextResponse } from "next/server";

const API_KEY = process.env.NEXT_PUBLIC_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (!API_KEY) {
    return NextResponse.json(
      { error: "API Key not configured" },
      { status: 500 },
    );
  }

  if (!q) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  try {
    const url = `${BASE_URL}/forecast?q=${encodeURIComponent(q)}&units=metric&appid=${process.env.NEXT_PUBLIC_API_KEY}`;
    const response = await fetch(url, {
      next: { revalidate: 300 }, // Cache for 5 minutes (respects free tier)
    });

    if (!response.ok) {
      throw new Error(`Weather API responded with status: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Weather API Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch weather data" },
      { status: 500 },
    );
  }
}
