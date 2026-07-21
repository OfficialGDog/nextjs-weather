import { render, screen, within } from "@testing-library/react";
import { useQuery } from "@tanstack/react-query";
import Home from "./page";
import type { WeatherData } from "@/types/Weather";

// Mock react-query so we control exactly what the component receives,
// without needing a QueryClientProvider or real network calls.
jest.mock("@tanstack/react-query", () => ({
  useQuery: jest.fn(),
}));

const mockedUseQuery = useQuery as jest.Mock;

function mockWeatherData(): WeatherData {
  return {
    cod: "200",
    message: 0,
    cnt: 1,
    list: [
      {
        dt: 1700000000,
        main: {
          temp: 9,
          feels_like: 7,
          temp_min: 8,
          temp_max: 10,
          pressure: 1012,
          sea_level: 1012,
          grnd_level: 1000,
          humidity: 80,
          temp_kf: 0,
        },
        weather: [
          { id: 801, main: "Clouds", description: "few clouds", icon: "02d" },
        ],
        clouds: { all: 20 },
        wind: { speed: 4, deg: 200, gust: 6 },
        visibility: 10000,
        pop: 0,
        sys: { pod: "d" },
        dt_txt: "2024-01-01 08:00:00",
      },
    ],
    city: {
      id: 1,
      name: "Newcastle upon Tyne",
      coord: { lat: 54.97, lon: -1.61 },
      country: "GB",
      population: 300000,
      timezone: 0,
      sunrise: 1700000000 - 3600, // arbitrary, just needs to be before dt
      sunset: 1700000000 + 3600 * 8,
    },
  };
}

describe("homepage test", () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it("shows a loading state", () => {
    mockedUseQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    });

    render(<Home />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("shows an error state", () => {
    mockedUseQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error("network down"),
    });

    render(<Home />);

    expect(screen.getByText("Error loading weather")).toBeInTheDocument();
  });

  it("renders the city name, temperature, and condition once data loads", () => {
    mockedUseQuery.mockReturnValue({
      data: mockWeatherData(),
      isLoading: false,
      error: null,
    });

    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "Newcastle upon Tyne" }),
    ).toBeInTheDocument();
    expect(screen.getByText("9°C")).toBeInTheDocument();
    expect(screen.getByText("Clouds, few clouds")).toBeInTheDocument();
  });

  it("renders the hourly forecast", () => {
    const data = mockWeatherData();
    mockedUseQuery.mockReturnValue({
      data,
      isLoading: false,
      error: null,
    });

    render(<Home />);

    expect(screen.getByText("Hourly Forecast")).toBeInTheDocument();
    const hourlyItems = screen.getAllByTestId("hourly-item");

    const firstItem = data.list[0];
    const expectedTemp = `${Math.round(firstItem.main.temp)}°`;
    expect(within(hourlyItems[0]).getByText(expectedTemp)).toBeInTheDocument();

  });
});
