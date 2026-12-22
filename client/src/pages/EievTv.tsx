import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
    FaArrowRight,
    FaChevronLeft,
    FaChevronRight,
    FaExternalLinkAlt,
    FaFilm,
    FaLink,
    FaPlay,
    FaTimes,
    FaYoutube,
} from "react-icons/fa";
import api from "@/lib/api";

type TvStatus = "draft" | "published";
type SourceType = "upload" | "youtube" | "url";

type EievItem = {
    id: number;
    user_id: number;
    title: string;
    slug: string;
    source_type: SourceType;
    video: string;
    thumbnail: string | null;
    duration: string | null;
    status: TvStatus;
    created_at: string;
    updated_at: string;
};

type PaginatedResponse<T> = {
    current_page: number;
    data: T[];
    last_page: number;
    total: number;
};

const isExternalUrl = (value: string | null | undefined) =>
    Boolean(value && (value.startsWith("http://") || value.startsWith("https://")));

const resolveMediaSrc = (value: string | null | undefined) => {
    if (!value) return "";
    if (isExternalUrl(value)) return value;
    return `${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${value}`;
};

const extractYouTubeId = (url: string): string | null => {
    const match = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return match?.[1] ?? null;
};

export default function EievTv() {
    const [activeVideo, setActiveVideo] = useState<EievItem | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    const [isArchiveOpen, setIsArchiveOpen] = useState(false);
    const [archivePage, setArchivePage] = useState(1);

    const { data, isLoading, isError, isFetching } = useQuery<PaginatedResponse<EievItem>>({
        queryKey: ["public-eiev-tv"],
        queryFn: async () => {
            const res = await api.get("eiev", { params: { page: 1 } });
            return res.data;
        },
        placeholderData: (prev) => prev,
    });

    const {
        data: archiveData,
        isLoading: isArchiveLoading,
        isFetching: isArchiveFetching,
    } = useQuery<PaginatedResponse<EievItem>>({
        queryKey: ["public-eiev-tv-archive", archivePage],
        queryFn: async () => {
            const res = await api.get("eiev", {
                params: { page: archivePage, per_page: 15 },
            });
            return res.data;
        },
        enabled: isArchiveOpen,
        placeholderData: (prev) => prev,
    });

    const playlist = data?.data ?? [];

    useEffect(() => {
        if (playlist.length === 0) {
            setActiveVideo(null);
            return;
        }
        if (!activeVideo || !playlist.some((v) => v.id === activeVideo.id)) {
            setActiveVideo(playlist[0]);
            setIsPlaying(false);
        }
    }, [playlist, activeVideo]);

    const handleSelectVideo = (video: EievItem) => {
        setActiveVideo(video);
        setIsPlaying(true);
    };

    const openArchiveModal = () => {
        setArchivePage(1);
        setIsArchiveOpen(true);
    };

    const archiveItems = archiveData?.data ?? [];
    const ytId =
        activeVideo?.source_type === "youtube" ? extractYouTubeId(activeVideo.video) : null;
    const directVideoSrc =
        activeVideo?.source_type === "upload"
            ? resolveMediaSrc(activeVideo.video)
            : activeVideo?.source_type === "url"
              ? activeVideo.video
              : "";

    return (
        <section className="border-b border-[#232A38] bg-[#0B0E14] text-[#F3F4F6] lg:px-16 md:px-8 px-4 py-6">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#232A38] pb-4 mb-5">
                <div className="flex items-center gap-2.5">
                    <span className="w-0.75 h-5 bg-[#D92B4B] rounded-full" />
                    <h1 className="lg:text-lg md:text-md text-sm font-bold tracking-[0.08em] uppercase">
                        EIEV TV
                    </h1>
                    {isFetching && !isLoading && (
                        <span className="text-[10px] tracking-[0.16em] uppercase text-[#22D3EE]">
                            Syncing...
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    onClick={openArchiveModal}
                    className="text-[12px] font-semibold tracking-[0.16em] uppercase text-[#F3F4F6] hover:text-[#D92B4B] transition-colors cursor-pointer"
                >
                    ALL VIDEOS
                </button>
            </div>

            {isLoading ? (
                <div className="py-24 flex justify-center">
                    <div className="animate-spin w-6 h-6 border-2 border-[#D92B4B] border-t-transparent rounded-full" />
                </div>
            ) : isError ? (
                <div className="bg-[#121722] border border-[#232A38] rounded-md p-10 text-center text-xs text-[#fca5a5]">
                    Failed to load EIEV TV videos. Please try again later.
                </div>
            ) : !activeVideo ? (
                <div className="bg-[#121722] border border-[#232A38] rounded-md p-10 text-center text-xs text-[#8B95A5]">
                    No published videos yet.
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Playlist */}
                    <div className="lg:col-span-4 flex flex-col gap-2.5">
                        <h2 className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#8B95A5] mb-1">
                            PLAYLIST
                        </h2>

                        <div className="flex flex-col gap-2.5 max-h-140 overflow-y-auto pr-1">
                            {playlist.map((video) => {
                                const isActive = activeVideo.id === video.id;
                                const thumbSrc = resolveMediaSrc(video.thumbnail);
                                return (
                                    <button
                                        key={video.id}
                                        type="button"
                                        onClick={() => handleSelectVideo(video)}
                                        className={`w-full text-left flex items-center gap-3 p-1.5 rounded-md border transition-colors cursor-pointer ${
                                            isActive
                                                ? "bg-[#121722] border-[#D92B4B]"
                                                : "bg-[#121722]/70 border-[#232A38] hover:border-[#8B95A5]/60"
                                        }`}
                                    >
                                        <div className="relative w-24 h-14 rounded overflow-hidden shrink-0 bg-[#0E131B]">
                                            {thumbSrc ? (
                                                <img
                                                    src={thumbSrc}
                                                    alt={video.title}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-[#8B95A5]">
                                                    <FaFilm />
                                                </div>
                                            )}
                                            <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                                                <span className="w-5 h-5 rounded-full bg-black/50 border border-white/70 flex items-center justify-center">
                                                    <FaPlay className="text-[7px] text-white ml-0.5" />
                                                </span>
                                            </span>
                                            {video.duration && (
                                                <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[9px] px-1 py-0.5 rounded tabular-nums leading-none">
                                                    {video.duration}
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-[12px] font-semibold text-[#F3F4F6] leading-snug line-clamp-3 pr-1">
                                            {video.title}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Now Playing */}
                    <div className="lg:col-span-8 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between mb-1">
                            <h2 className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#8B95A5]">
                                NOW PLAYING
                            </h2>
                            <span className="text-[11px] font-semibold text-[#F3F4F6] truncate max-w-md">
                                {activeVideo.title}
                            </span>
                        </div>

                        <div className="relative w-full aspect-video rounded-md overflow-hidden border border-[#232A38] bg-[#121722]">
                            {isPlaying && activeVideo.source_type === "youtube" && ytId ? (
                                <iframe
                                    key={activeVideo.id}
                                    src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`}
                                    title={activeVideo.title}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="w-full h-full border-0"
                                />
                            ) : isPlaying && directVideoSrc ? (
                                <video
                                    key={activeVideo.id}
                                    src={directVideoSrc}
                                    poster={resolveMediaSrc(activeVideo.thumbnail) || undefined}
                                    controls
                                    autoPlay
                                    playsInline
                                    className="w-full h-full object-contain bg-black"
                                />
                            ) : (
                                <>
                                    {resolveMediaSrc(activeVideo.thumbnail) ? (
                                        <img
                                            src={resolveMediaSrc(activeVideo.thumbnail)}
                                            alt={activeVideo.title}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-[#8B95A5]">
                                            <FaFilm className="text-3xl" />
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-linear-to-tr from-purple-900/40 via-transparent to-black/30" />
                                    <button
                                        type="button"
                                        onClick={() => setIsPlaying(true)}
                                        aria-label="Play video"
                                        className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-[#D92B4B] hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 cursor-pointer"
                                    >
                                        <FaPlay className="text-sm ml-0.5" />
                                    </button>

                                    {activeVideo.duration && (
                                        <span className="absolute bottom-3 right-4 bg-black/70 text-white text-[11px] font-medium px-2 py-0.5 rounded tabular-nums">
                                            {activeVideo.duration}
                                        </span>
                                    )}
                                </>
                            )}
                        </div>

                        {activeVideo.source_type === "youtube" && (
                            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-md bg-[#121722] border border-[#232A38] text-[11px] text-[#8B95A5]">
                                <span>
                                    Embed blocked or live stream not playing? Open directly on YouTube.
                                </span>
                                <a
                                    href={activeVideo.video}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1.5 text-[#22D3EE] font-semibold hover:underline shrink-0"
                                >
                                    <span>Watch on YouTube</span>
                                    <FaExternalLinkAlt className="text-[9px]" />
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* All Videos Modal Table */}
            {isArchiveOpen && (
                <div
                    onClick={() => setIsArchiveOpen(false)}
                    className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-4xl max-h-[85vh] bg-[#121722] border border-[#232A38] rounded-md overflow-hidden flex flex-col shadow-2xl"
                    >
                        <div className="px-5 py-3.5 bg-[#0E131B] border-b border-[#232A38] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="w-0.75 h-4 bg-[#D92B4B] rounded-full" />
                                <h2 className="text-xs font-bold tracking-[0.16em] uppercase text-[#F3F4F6]">
                                    ALL VIDEOS
                                </h2>
                                <span className="text-[10px] tracking-[0.14em] uppercase text-[#8B95A5] tabular-nums">
                                    ({archiveData?.total ?? 0})
                                </span>
                                {isArchiveFetching && !isArchiveLoading && (
                                    <span className="text-[10px] tracking-[0.14em] uppercase text-[#22D3EE]">
                                        Syncing...
                                    </span>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsArchiveOpen(false)}
                                className="text-[#8B95A5] hover:text-white cursor-pointer"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="overflow-y-auto flex-1">
                            {isArchiveLoading ? (
                                <div className="py-16 flex justify-center">
                                    <div className="animate-spin w-6 h-6 border-2 border-[#D92B4B] border-t-transparent rounded-full" />
                                </div>
                            ) : archiveItems.length === 0 ? (
                                <div className="p-10 text-center text-xs text-[#8B95A5]">
                                    No videos found.
                                </div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 bg-[#0E131B] border-b border-[#232A38] text-[10px] font-semibold tracking-[0.15em] uppercase text-[#8B95A5]">
                                        <tr>
                                            <th className="py-3 px-4 w-12">#</th>
                                            <th className="py-3 px-4">Video</th>
                                            <th className="py-3 px-4 hidden sm:table-cell">Source</th>
                                            <th className="py-3 px-4 hidden sm:table-cell">Duration</th>
                                            <th className="py-3 px-4 text-right">Play</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#232A38] text-xs">
                                        {archiveItems.map((video, idx) => (
                                            <tr
                                                key={video.id}
                                                onClick={() => {
                                                    handleSelectVideo(video);
                                                    setIsArchiveOpen(false);
                                                }}
                                                className="hover:bg-white/3 transition-colors cursor-pointer"
                                            >
                                                <td className="py-3 px-4 text-[11px] text-[#8B95A5] tabular-nums">
                                                    {(archivePage - 1) * 15 + idx + 1}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={resolveMediaSrc(video.thumbnail)}
                                                            alt={video.title}
                                                            className="w-16 h-11 rounded object-cover border border-[#232A38] bg-[#0E131B] shrink-0"
                                                        />
                                                        <p className="font-semibold text-[#F3F4F6] line-clamp-2">
                                                            {video.title}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 hidden sm:table-cell">
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0E131B] border border-[#232A38] text-[10px] uppercase tracking-wider text-[#94A3B8]">
                                                        {video.source_type === "youtube" && (
                                                            <FaYoutube className="text-[#D92B4B]" />
                                                        )}
                                                        {video.source_type === "url" && (
                                                            <FaLink className="text-[#22D3EE]" />
                                                        )}
                                                        {video.source_type === "upload" && (
                                                            <FaFilm className="text-[#22D3EE]" />
                                                        )}
                                                        {video.source_type}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-[11px] text-[#94A3B8] font-mono tabular-nums hidden sm:table-cell">
                                                    {video.duration || "--:--"}
                                                </td>
                                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#D92B4B]">
                                                        Watch <FaArrowRight className="text-[9px]" />
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        {archiveData && archiveData.last_page > 1 && (
                            <div className="px-5 py-3 bg-[#0E131B] border-t border-[#232A38] flex items-center justify-between text-xs">
                                <span className="text-[11px] text-[#8B95A5] tabular-nums">
                                    Page {archiveData.current_page} of {archiveData.last_page}
                                </span>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={archivePage <= 1}
                                        onClick={() => setArchivePage((p) => Math.max(1, p - 1))}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#121722] border border-[#232A38] disabled:opacity-40 text-[11px] cursor-pointer"
                                    >
                                        <FaChevronLeft className="text-[10px]" />
                                        Prev
                                    </button>
                                    <button
                                        type="button"
                                        disabled={archivePage >= archiveData.last_page}
                                        onClick={() =>
                                            setArchivePage((p) =>
                                                Math.min(archiveData.last_page, p + 1)
                                            )
                                        }
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#121722] border border-[#232A38] disabled:opacity-40 text-[11px] cursor-pointer"
                                    >
                                        Next
                                        <FaChevronRight className="text-[10px]" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}