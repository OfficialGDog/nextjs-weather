import { searchCities } from "@/lib/weather";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";

type CityResult = {
  name: string;
  state?: string;
  country: string;
  lat: number;
  lon: number;
};

export function CitySearch({ onSelect }: { onSelect: (query: string) => void }) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounce so we don't fire a request on every keystroke
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  // Close the dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { data: results, isFetching } = useQuery({
    queryKey: ["citySearch", debouncedQuery],
    queryFn: () => searchCities(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    staleTime: 60 * 1000,
  });

  const showDropdown = isFocused && debouncedQuery.length >= 2;

  function handleSelect(result: CityResult) {
    const cityQuery = [result.name, result.state, result.country]
      .filter(Boolean)
      .join(",");
    onSelect(cityQuery);
    setQuery("");
    setIsFocused(false);
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-sm focus-within:border-white/30">
        <span className="text-base opacity-70">🔍</span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search for a city"
          className="w-full bg-transparent text-sm font-medium placeholder:text-white/60 focus:outline-none"
        />
      </div>

      {showDropdown && (
        <div className="absolute left-0 z-20 mt-2 w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-800/95 shadow-xl backdrop-blur-md">
          {isFetching && (
            <p className="px-4 py-3 text-sm opacity-70">Searching…</p>
          )}
          {!isFetching && results?.length === 0 && (
            <p className="px-4 py-3 text-sm opacity-70">No cities found</p>
          )}
          {!isFetching &&
            results?.map((location, i) => (
              <button
                key={`${location.lat}-${location.lon}-${i}`}
                onClick={() => handleSelect(location)}
                className="block w-full px-4 py-3 text-left text-sm font-medium transition hover:bg-white/10"
              >
                {[location.name, location.state, location.country].filter(Boolean).join(", ")}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}