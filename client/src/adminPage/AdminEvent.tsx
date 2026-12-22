import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "react-toastify";
import { formatEventDateRange } from "@/lib/formateDateRange";

type Sport = "ENDURANCE" | "JUMPING" | "FLAT RACING" | "CAMEL RACING";
type EventTab = "UPCOMING" | "PASSED" | "RIDERS CLIPS";
type EventStatus = "NEXT RACE" | "UPCOMING" | "COMPLETED";
type PublishStatus = "draft" | "published";

interface Country {
  id: number;
  iso2: string;
  iso3?: string | null;
  name: string;
}

interface EventItem {
  id: number;
  country_id: number | null;
  country?: Country | null;
  round: string;
  race: string;
  slug: string;
  sport: Sport;
  tab: EventTab;
  start_date: string | null;
  end_date: string | null;
  category: string;
  status: EventStatus;
  season: string;
  publish_status: PublishStatus;
}

interface PaginatedEventsResponse {
  data: EventItem[];
  current_page: number;
  last_page: number;
  total: number;
}

interface EventFormState {
  country_id: string;
  round: string;
  race: string;
  sport: Sport;
  tab: EventTab;
  start_date: string;
  end_date: string;
  category: string;
  status: EventStatus;
  season: string;
  publish_status: PublishStatus;
}

const SPORTS: Sport[] = ["ENDURANCE", "JUMPING", "FLAT RACING", "CAMEL RACING"];
const TABS: EventTab[] = ["UPCOMING", "PASSED", "RIDERS CLIPS"];
const STATUSES: EventStatus[] = ["NEXT RACE", "UPCOMING", "COMPLETED"];

const INITIAL_FORM: EventFormState = {
  country_id: "",
  round: "",
  race: "",
  sport: "ENDURANCE",
  tab: "UPCOMING",
  start_date: "",
  end_date: "",
  category: "",
  status: "UPCOMING",
  season: "2026/27",
  publish_status: "published",
};

function iso2ToFlag(iso2?: string | null): string {
  if (!iso2 || iso2.length !== 2) return "🏳️";
  return String.fromCodePoint(
    ...iso2
      .toUpperCase()
      .split("")
      .map((ch) => 127397 + ch.charCodeAt(0))
  );
}

export default function AdminEvent() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sportFilter, setSportFilter] = useState<string>("ALL");
  const [tabFilter, setTabFilter] = useState<string>("ALL");
  const [publishFilter, setPublishFilter] = useState<string>("ALL");
  const [countryFilter, setCountryFilter] = useState<string>("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [form, setForm] = useState<EventFormState>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const filterParams = useMemo(
    () => ({
      page,
      search: search.trim() || undefined,
      sport: sportFilter !== "ALL" ? sportFilter : undefined,
      tab: tabFilter !== "ALL" ? tabFilter : undefined,
      publish_status: publishFilter !== "ALL" ? publishFilter : undefined,
      country_id: countryFilter !== "ALL" ? countryFilter : undefined,
    }),
    [page, search, sportFilter, tabFilter, publishFilter, countryFilter]
  );

  const { data: countries = [] } = useQuery<Country[]>({
    queryKey: ["countries"],
    queryFn: async () => {
      const res = await api.get("countries");
      return Array.isArray(res.data) ? res.data : res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 60,
  });

  const { data, isLoading, isFetching, isError } = useQuery<PaginatedEventsResponse>({
    queryKey: ["admin-events", filterParams],
    queryFn: async () => {
      const res = await api.get("all-event", { params: filterParams });
      return res.data;
    },
    placeholderData: (prev) => prev,
  });

  useEffect(() => {
    setPage(1);
  }, [search, sportFilter, tabFilter, publishFilter, countryFilter]);

  const invalidateEvents = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-events"] });
    queryClient.invalidateQueries({ queryKey: ["events"] });
  };

  const saveMutation = useMutation({
    mutationFn: async (payload: EventFormState) => {
      const body = {
        country_id: payload.country_id ? Number(payload.country_id) : null,
        round: payload.round.trim(),
        race: payload.race.trim(),
        sport: payload.sport,
        tab: payload.tab,
        start_date: payload.start_date || null,
        end_date: payload.end_date || null,
        category: payload.category.trim(),
        status: payload.status,
        season: payload.season.trim() || "2026/27",
        publish_status: payload.publish_status,
      };

      if (editingEvent) {
        const res = await api.post(`event/${editingEvent.id}`, body);
        return res.data;
      }

      const res = await api.post("event", body);
      return res.data;
    },
    onSuccess: () => {
      invalidateEvents();
      closeModal();
    },
    onError: (e: any) => {
        const errors = e.response?.data?.errors
        if(errors){
        Object.values(errors).forEach((messages)=>{
            ;(messages as string[]).forEach((message)=>{
            toast.error(message)
            })
        })
        return
        }
        toast.error( e.response?.data?.message || "Something went wrong" )
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`event/${id}`);
    },
    onSuccess: () => {
      invalidateEvents();
    },
  });

  const openCreateModal = () => {
    setEditingEvent(null);
    setForm(INITIAL_FORM);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: EventItem) => {
    setEditingEvent(item);
    setForm({
      country_id: item.country_id ? String(item.country_id) : "",
      round: item.round,
      race: item.race,
      sport: item.sport,
      tab: item.tab,
      start_date: item.start_date ?? "",
      end_date: item.end_date ?? "",
      category: item.category,
      status: item.status,
      season: item.season || "2026/27",
      publish_status: item.publish_status,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEvent(null);
    setFormError(null);
  };

  const handleDelete = (item: EventItem) => {
    if (!window.confirm(`Delete "${item.round} - ${item.race}"?`)) return;
    deleteMutation.mutate(item.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    saveMutation.mutate(form);
  };

  const events = data?.data ?? [];
  const currentPage = data?.current_page ?? 1;
  const lastPage = data?.last_page ?? 1;

  return (
    <div className="space-y-6 p-6 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Events Calendar Admin</h1>
          <p className="text-sm text-slate-400">
            Total: {data?.total ?? 0} events · 10 per page
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
        >
          + Add Event
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search round, race, category..."
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />

        <select
          value={sportFilter}
          onChange={(e) => setSportFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="ALL">All Sports</option>
          {SPORTS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={tabFilter}
          onChange={(e) => setTabFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="ALL">All Tabs</option>
          {TABS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="ALL">All Countries</option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>
              {iso2ToFlag(c.iso2)} {c.name}
            </option>
          ))}
        </select>

        <select
          value={publishFilter}
          onChange={(e) => setPublishFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        >
          <option value="ALL">All Publish Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
            <tr>
              <th className="px-4 py-3">Round</th>
              <th className="px-4 py-3">Race</th>
              <th className="px-4 py-3">Sport / Tab</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Publish</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  Loading events...
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-rose-400">
                  Failed to load events.
                </td>
              </tr>
            ) : events.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  No events found.
                </td>
              </tr>
            ) : (
              events.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono font-semibold text-emerald-400">
                    {item.round}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{item.race}</div>
                    <div className="text-xs text-slate-400">{item.category}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs font-semibold">{item.sport}</div>
                    <div className="text-xs text-slate-400">{item.tab}</div>
                  </td>
                  <td className="px-4 py-3">
                    {item.country ? (
                      <span>
                        {iso2ToFlag(item.country.iso2)} {item.country.name}
                      </span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div>{formatEventDateRange(item.start_date, item.end_date)}</div>
                    <div className="text-xs text-slate-400">{item.season}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded bg-slate-800 px-2 py-1 text-xs">
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium ${
                        item.publish_status === "published"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {item.publish_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="rounded border border-slate-700 px-2.5 py-1 text-xs hover:bg-slate-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={deleteMutation.isPending}
                        onClick={() => handleDelete(item)}
                        className="rounded border border-rose-800/70 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-950/60 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-400">
          Page {currentPage} of {lastPage} {isFetching && "(updating...)"}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-slate-700 px-3 py-1.5 disabled:opacity-40"
          >
            Prev
          </button>
          <button
            type="button"
            disabled={currentPage >= lastPage}
            onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
            className="rounded-lg border border-slate-700 px-3 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                {editingEvent ? `Edit ${editingEvent.round}` : "Create Event"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-lg border border-rose-700 bg-rose-950/60 px-3 py-2 text-sm text-rose-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Round *</label>
                <input
                  required
                  value={form.round}
                  onChange={(e) => setForm({ ...form, round: e.target.value })}
                  placeholder="R100"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Season</label>
                <input
                    value={form.season}
                    onChange={(e) => setForm({ ...form, season: e.target.value })}
                    placeholder="2026/27"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-400">Race Name *</label>
                <input
                  required
                  value={form.race}
                  onChange={(e) => setForm({ ...form, race: e.target.value })}
                  placeholder="HH Sheikh Mohammed Bin Rashid Al Maktoum Endurance Cup"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Sport *</label>
                <select
                  value={form.sport}
                  onChange={(e) => setForm({ ...form, sport: e.target.value as Sport })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                >
                  {SPORTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Tab *</label>
                <select
                  value={form.tab}
                  onChange={(e) => setForm({ ...form, tab: e.target.value as EventTab })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                >
                  {TABS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Country</label>
                <select
                  value={form.country_id}
                  onChange={(e) => setForm({ ...form, country_id: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="">Select country</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {iso2ToFlag(c.iso2)} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Status *</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as EventStatus })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Start Date</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">End Date</label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Publish Status *</label>
                <select
                  value={form.publish_status}
                  onChange={(e) =>
                    setForm({ ...form, publish_status: e.target.value as PublishStatus })
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                >
                  <option value="published">published</option>
                  <option value="draft">draft</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs text-slate-400">Category *</label>
                <input
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="CEI2* 120 CIM · CEI1* 100 +2"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div className="mt-2 flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50"
                >
                  {saveMutation.isPending
                    ? "Saving..."
                    : editingEvent
                      ? "Update Event"
                      : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}