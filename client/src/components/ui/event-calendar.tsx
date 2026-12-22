import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { GoDotFill } from "react-icons/go";
import { FaArrowRight } from "react-icons/fa";
import { formatEventDateRange } from "@/lib/formateDateRange";
import api from "@/lib/api";

type EventSport =
  | "ENDURANCE"
  | "JUMPING"
  | "FLAT RACING"
  | "CAMEL RACING";

type EventTab = "UPCOMING" | "PASSED" | "RIDERS CLIPS";
type EventStatus = "NEXT RACE" | "UPCOMING" | "COMPLETED";

interface EventCountry {
  id: number;
  iso2: string;
  iso3?: string | null;
  name: string;
}

interface EventRecord {
  id: number;
  country_id: number | null;
  country?: EventCountry | null;
  round: string;
  race: string;
  slug: string;
  sport: EventSport;
  tab: EventTab;
  start_date: string;
  end_date: string | null;
  category: string;
  status: EventStatus;
  season: string;
  publish_status: "draft" | "published";
}

interface EventsIndexResponse {
  counts: Record<EventTab, number>;
  current_page: number;
  data: EventRecord[];
  last_page: number;
  total: number;
}

interface EventCalendarProps {
  season?: string;
  seasonLabel?: string;
  fullCalendarTo?: string;
}

const SPORTS: EventSport[] = [
  "ENDURANCE",
  "JUMPING",
  "FLAT RACING",
  "CAMEL RACING",
];

const TAB_CONFIG: Array<{
  key: EventTab;
  label: string;
  showCount: boolean;
}> = [
  { key: "UPCOMING", label: "UPCOMING", showCount: true },
  { key: "PASSED", label: "PASSED", showCount: true },
  { key: "RIDERS CLIPS", label: "RIDERS CLIPS", showCount: false },
];

function iso2ToFlagEmoji(iso2?: string | null): string {
  if (!iso2 || iso2.length !== 2) return "🏳️";
  return String.fromCodePoint(
    ...iso2
      .toUpperCase()
      .split("")
      .map((ch) => 127397 + ch.charCodeAt(0))
  );
}


export default function EventCalendar({
  season = "2026/27",
  seasonLabel = "2026 / 27 SEASON",
  fullCalendarTo = "/endurance",
}: EventCalendarProps) {
  const [activeSport, setActiveSport] = useState<EventSport>("ENDURANCE");
  const [activeTab, setActiveTab] = useState<EventTab>("UPCOMING");
  const [selectedCountry, setSelectedCountry] = useState<string>("ALL");
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    setPage(1);
  }, [activeSport, activeTab, selectedCountry, season]);

  const { data: countries = [] } = useQuery<EventCountry[]>({
    queryKey: ["events-countries"],
    queryFn: async () => {
      const res = await api.get("countries");
      return Array.isArray(res.data) ? res.data : res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 60,
  });

  const { data: eventsResponse, isLoading } = useQuery<EventsIndexResponse>({
    queryKey: [
      "events",
      {
        season,
        sport: activeSport,
        tab: activeTab,
        countryId: selectedCountry,
        page,
      },
    ],
    queryFn: async () => {
      const res = await api.get("/event", {
        params: {
          season,
          sport: activeSport,
          tab: activeTab,
          country_id: selectedCountry !== "ALL" ? selectedCountry : undefined,
          page,
        },
      });
      return res.data;
    },
    placeholderData: (prev) => prev,
  });

  const filteredEvents = eventsResponse?.data ?? [];
  const counts = eventsResponse?.counts ?? {
    UPCOMING: 0,
    PASSED: 0,
    "RIDERS CLIPS": 0,
  };
  const currentPage = eventsResponse?.current_page ?? 1;
  const lastPage = eventsResponse?.last_page ?? 1;

  return (
    <section className="space-y-4 lg:px-16 md:px-8 px-4 py-6 border-b border-[#232A38]">
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
            <span className="w-0.75 h-5 bg-[#22D3EE] rounded-full" />
            <h2 className="lg:text-lg md:text-md text-sm font-bold tracking-[0.14em] uppercase">
                EVENTS CALENDAR
            </h2>
            <span className="text-[10px] tracking-widest uppercase px-2.5 rounded bg-[#121722] border border-[#232A38] text-[#8B95A5]">
                {seasonLabel}
            </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
            {SPORTS.map((sport) => {
                const active = activeSport === sport;
                return (
                <button
                    key={sport}
                    type="button"
                    onClick={() => setActiveSport(sport)}
                    className={`px-3 rounded text-[9px] font-bold tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                    active
                        ? "bg-[#F3F4F6] text-[#0B0E14] border-[#F3F4F6]"
                        : "bg-[#121722] text-[#8B95A5] border-[#232A38] hover:text-[#F3F4F6]"
                    }`}
                >
                    {sport}
                </button>
                );
            })}
            </div>
        </div>

        <div className="bg-[#121722] border border-[#232A38] rounded-md overflow-hidden">
            <div className="p-4 border-b border-[#232A38] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
                {TAB_CONFIG.map((tab) => {
                const active = activeTab === tab.key;
                return (
                    <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3 rounded md:text-[10px] text-[9px] font-bold tracking-wider uppercase flex items-center gap-2 border transition-colors cursor-pointer ${
                        active
                        ? "bg-[#0f61a4] border-[#3B82F6]/40 text-[#F3F4F6]"
                        : "bg-[#0E131B] border-[#232A38] text-[#8B95A5] hover:text-[#F3F4F6]"
                    }`}
                    >
                    <span>{tab.label}</span>
                    {tab.showCount && (
                        <span className="px-1.5 rounded bg-white/10 text-[6px] tabular-nums">
                        {counts[tab.key] ?? 0}
                        </span>
                    )}
                    </button>
                );
                })}
            </div>

            <div className="flex items-center gap-2.5">
                <span className="text-[8px] tracking-[0.16em] uppercase text-[#8B95A5]">
                COUNTRY
                </span>
                <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="bg-[#0E131B] border border-[#232A38] rounded px-3 py-1.5 text-xs text-[#F3F4F6] focus:outline-none focus:border-[#22D3EE]"
                >
                <option value="ALL">All countries</option>
                {countries.map((country) => (
                    <option key={country.id} value={country.id}>
                    {iso2ToFlagEmoji(country.iso2)} {country.name}
                    </option>
                ))}
                </select>
            </div>
            </div>

            <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                <tr className="border-b border-[#232A38] text-[10px] tracking-[0.16em] uppercase text-[#8B95A5] bg-[#0E131B]/60">
                    <th className="py-3 px-4 font-semibold">ROUND</th>
                    <th className="py-3 px-4 font-semibold">RACE</th>
                    <th className="py-3 px-4 font-semibold whitespace-nowrap">
                    DATE
                    </th>
                    <th className="py-3 px-4 font-semibold">CATEGORY</th>
                    <th className="py-3 px-4 font-semibold text-right">STATUS</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-[#232A38]">
                {isLoading ? (
                    <tr>
                    <td
                        colSpan={5}
                        className="py-10 px-4 text-center text-xs text-[#8B95A5]"
                    >
                        Loading...
                    </td>
                    </tr>
                ) : filteredEvents.length > 0 ? (
                    filteredEvents.map((ev) => (
                    <tr
                        key={ev.id}
                        className="hover:bg-white/3 transition-colors"
                    >
                        <td className="px-4 text-[12px] font-semibold text-[#60A5FA] tabular-nums whitespace-nowrap">
                        {ev.round}
                        </td>
                        <td className="px-4">
                        <div className="flex items-start gap-2.5">
                            <span className="text-base leading-none mt-0.5">
                            {iso2ToFlagEmoji(ev.country?.iso2)}
                            </span>
                            <div>
                            <p className="text-[14px] font-semibold text-[#F3F4F6]">
                                {ev.race}
                            </p>
                            <p className="text-[12px] text-[#8B95A5] mt-0.5">
                                {(ev.country?.iso3 || ev.country?.iso2 || "—")} ·{" "}
                                {ev.country?.name || "—"}
                            </p>
                            </div>
                        </div>
                        </td>
                        <td className="px-4 text-[12px] text-[#F3F4F6] tabular-nums whitespace-nowrap">
                        {formatEventDateRange(ev.start_date, ev.end_date)}
                        </td>
                        <td className="px-4 text-[12px] text-[#8B95A5] whitespace-nowrap">
                        {ev.category}
                        </td>
                        <td className="px-4 text-right whitespace-nowrap">
                        <span
                            className={`inline-flex items-center gap-1 px-3 rounded text-[10px] font-semibold tracking-wider uppercase border ${
                            ev.status === "NEXT RACE"
                                ? "bg-[#1D3557] text-[#7DD3FC] border-[#38BDF8]/40"
                                : "bg-[#0E131B] text-[#94A3B8] border-[#232A38]"
                            }`}
                        >
                            <GoDotFill size={8} />
                            {ev.status}
                        </span>
                        </td>
                    </tr>
                    ))
                ) : (
                    <tr>
                    <td
                        colSpan={5}
                        className="py-10 px-4 text-center text-xs text-[#8B95A5]"
                    >
                        N/A
                    </td>
                    </tr>
                )}
                </tbody>
                <tfoot>
                {lastPage > 1 && (
                    <tr>
                    <td
                        colSpan={5}
                        className="px-4 py-2.5 border-t border-[#232A38] bg-[#0E131B]/40"
                    >
                        <div className="flex items-center justify-between text-[10px] tracking-wider uppercase text-[#8B95A5]">
                        <span>
                            PAGE {currentPage} / {lastPage} · {eventsResponse?.total ?? 0} EVENTS
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                            type="button"
                            disabled={currentPage <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="px-2.5 py-1 rounded bg-[#121722] border border-[#232A38] text-[#F3F4F6] disabled:opacity-40 cursor-pointer"
                            >
                            PREV
                            </button>
                            <button
                            type="button"
                            disabled={currentPage >= lastPage}
                            onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                            className="px-2.5 py-1 rounded bg-[#121722] border border-[#232A38] text-[#F3F4F6] disabled:opacity-40 cursor-pointer"
                            >
                            NEXT
                            </button>
                        </div>
                        </div>
                    </td>
                    </tr>
                )}
                <tr>
                    <td colSpan={5} className="p-0 border-t border-[#232A38]">
                    <Link
                        to={fullCalendarTo}
                        className="group flex items-center justify-between px-4 py-3.5 bg-[#0E131B]/70 hover:bg-[#141C2B] text-[10px] font-semibold tracking-[0.18em] uppercase text-[#94A3B8] hover:text-[#F3F4F6] transition-colors rounded-b-md"
                    >
                        <span className="text-[10px]">FULL SEASON CALENDAR</span>
                        <FaArrowRight className="text-[10px] transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                    </td>
                </tr>
                </tfoot>
            </table>
            </div>
        </div>
    </section>
  );
}