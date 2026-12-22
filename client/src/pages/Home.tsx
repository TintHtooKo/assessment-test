import { useEffect, useMemo, useState } from "react";
import { GoDotFill } from "react-icons/go";
import { FaExternalLinkAlt, FaPlay, FaArrowRight } from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";
import AbuDhabi from "@/assets/channel/abu-dhabi-sports.png";
import YasExtra from "@/assets/channel/yas-extra.png";
import YasTv from "@/assets/channel/yas-tv.png";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import EventCalendar from "@/components/ui/event-calendar";

type TvStatus = "draft" | "published";
type SourceType = "upload" | "youtube" | "url" | "live";

interface ChannelFeed {
    id: string;
    name: string;
    img: any;
    sublabel: string;
    isLive: boolean;
}

interface EievItem {
    id: number;
    user_id: number;
    title: string;
    slug: string;
    source_type: SourceType;
    video: string;
    thumbnail: string | null;
    duration: string | null;
    status: TvStatus;
    is_live?: boolean;
    created_at: string;
    updated_at: string;
}

interface PaginatedResponse<T> {
    current_page: number;
    data: T[];
    last_page: number;
    total: number;
}


const resolveMediaSrc = (value: string | null | undefined) => {
    if (!value) return "";
    if (value.startsWith("http://") || value.startsWith("https://")) return value;
    return `${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${value}`;
};

const extractYouTubeId = (url: string): string | null => {
    const match = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return match?.[1] ?? null;
};

const isLiveEievItem = (item: EievItem): boolean => {
    if (item.is_live || item.source_type === "live") return true;
    return /youtube\.com\/live\/|[?&]live=1/i.test(item.video);
};

const formatRelativeOrDate = (iso: string) => {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return iso;
    const diffDays = Math.floor((Date.now() - parsed.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return parsed.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const CHANNELS: ChannelFeed[] = [
    { id: "yas-tv", name: "YAS TV", img: <img src={YasTv} className=" w-8" />, sublabel: "YAS TV", isLive: false },
    { id: "ad-1", name: "Abu Dhabi Sports 1", img: <img src={AbuDhabi} className=" w-8" />, sublabel: "ABU DHABI SPORTS TV", isLive: false },
    { id: "ad-2", name: "Abu Dhabi Sports 2", img: <img src={AbuDhabi} className=" w-8" />, sublabel: "ABU DHABI SPORTS TV", isLive: false },
    { id: "yas-extra", name: "YAS Extra", img: <img src={YasExtra} className=" w-8" />, sublabel: "YAS TV EXTRA", isLive: false },
    { id: "ad-extra", name: "AD Sports Extra", img: <img src={AbuDhabi} className=" w-8" />, sublabel: "ABU DHABI SPORTS TV", isLive: false },
];


export default function Home() {
    const [activeChannel, setActiveChannel] = useState<ChannelFeed>(CHANNELS[0]);
    const [activeTvVideo, setActiveTvVideo] = useState<EievItem | null>(null);
    const [isTvPlaying, setIsTvPlaying] = useState<boolean>(false);
    const [liveNotice, setLiveNotice] = useState<string | null>(null);
    const [myTime, setMyTime] = useState<string>("11:35 PM");

    const { data: tvData, isLoading: isTvLoading, isError: isTvError } = useQuery<
        PaginatedResponse<EievItem>
    >({
        queryKey: ["home-eiev-tv"],
        queryFn: async () => {
            const res = await api.get("eiev", { params: { page: 1 } });
            return res.data;
        },
        placeholderData: (prev) => prev,
    });

    const tvItems = tvData?.data ?? [];
    const featuredTv = tvItems[0] ?? null;
    const sidebarTvItems = tvItems.slice(1, 5);

    const latestLiveVideo = useMemo(() => {
        return tvItems.find((item) => isLiveEievItem(item)) ?? null;
    }, [tvItems]);

    useEffect(() => {
        const updateClock = () => {
            const formatted = new Intl.DateTimeFormat("en-US", {
                timeZone: "Asia/Dubai",
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
            }).format(new Date());
            setMyTime(formatted);
        };
        updateClock();
        const timer = setInterval(updateClock, 30_000);
        return () => clearInterval(timer);
    }, []);


    const handleSelectTv = (item: EievItem) => {
        setLiveNotice(null);
        setActiveTvVideo(item);
        setIsTvPlaying(true);
    };

    const handlePlayLiveButton = () => {
        if (latestLiveVideo) {
            handleSelectTv(latestLiveVideo);
            return;
        }
        setIsTvPlaying(false);
        setActiveTvVideo(null);
        setLiveNotice("No live stream right now, or the live has ended.");
    };

    const activeYtId =
        activeTvVideo &&
        (activeTvVideo.source_type === "youtube" || activeTvVideo.source_type === "live")
            ? extractYouTubeId(activeTvVideo.video)
            : null;
    const activeDirectSrc =
        activeTvVideo?.source_type === "upload"
            ? resolveMediaSrc(activeTvVideo.video)
            : activeTvVideo?.source_type === "url" || activeTvVideo?.source_type === "live"
              ? activeTvVideo.video
              : "";

    const scrollToTop =()=>{
        window.scrollTo({
            top:0,
            behavior:'smooth'
        })
    }

    return (
        <div className="min-h-screen bg-[#0B0E14] text-[#F3F4F6]">
            <section className="bg-[#0E131B] gap-3 flex items-center justify-end lg:px-16 md:px-8 px-4 py-1.5 border-b border-[#232A38]">
                <div className="flex items-center border border-[#232A38] px-2 py-0.5 gap-1.5 rounded bg-[#121722]">
                    <GoDotFill
                        size={10}
                        className={latestLiveVideo ? "text-[#D92B4B]" : "text-[#22D3EE]"}
                    />
                    <span
                        className={`text-[12px] tracking-wider font-medium ${
                            latestLiveVideo ? "text-[#F3F4F6]" : "text-[#22D3EE]"
                        }`}
                    >
                        {latestLiveVideo ? "LIVE" : "OFF AIR"}
                    </span>
                </div>
                <p className="text-[10px] tracking-wider text-[#8B95A5]">MY TIME</p>
                <p className="text-[12px] font-semibold tabular-nums text-[#F3F4F6]">
                    {myTime}
                </p>
            </section>

            <section className="lg:px-16 md:px-8 px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch border-b border-[#232A38]">
                <div className="lg:col-span-8 flex flex-col gap-4">
                    <div className="relative bg-[#121722] border border-[#232A38] rounded-md overflow-hidden min-h-80 sm:min-h-107.5 flex flex-col justify-between p-4">
                        <div className="flex items-center justify-between gap-3 z-10">
                            <div className="flex items-center gap-3 min-w-0">
                                {activeTvVideo && isTvPlaying ? (
                                    <span className="inline-flex items-center gap-1 bg-[#D92B4B]/20 border border-[#D92B4B]/50 px-2.5 py-0.5 rounded text-[10px] tracking-wider text-[#F3F4F6] shrink-0">
                                        <GoDotFill size={10} className="text-[#D92B4B]" />
                                        {isLiveEievItem(activeTvVideo) ? "LIVE" : "EIEV TV"}
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 bg-[#0B0E14]/90 border border-[#232A38] px-2.5 py-0.5 rounded text-[10px] tracking-wider text-[#22D3EE] shrink-0">
                                        <GoDotFill size={10} />
                                        OFF AIR
                                    </span>
                                )}
                                <span className="text-[10px] text-[#8B95A5] truncate">
                                    {activeTvVideo && isTvPlaying ? (
                                        <>
                                            Playing:{" "}
                                            <strong className="text-[#F3F4F6] font-medium">
                                                {activeTvVideo.title}
                                            </strong>
                                        </>
                                    ) : (
                                        <>
                                            Watching:{" "}
                                            <strong className="text-[#F3F4F6] font-medium">
                                                {activeChannel.name}
                                            </strong>
                                        </>
                                    )}
                                </span>
                            </div>

                            {activeTvVideo && isTvPlaying && (
                                <div className="flex items-center gap-3 shrink-0">
                                    {(activeTvVideo.source_type === "youtube" ||
                                        activeTvVideo.source_type === "live") && (
                                        <a
                                            href={activeTvVideo.video}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 text-[10px] text-[#22D3EE] hover:underline"
                                        >
                                            <span>YouTube</span>
                                            <FaExternalLinkAlt className="text-[9px]" />
                                        </a>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsTvPlaying(false);
                                            setActiveTvVideo(null);
                                            setLiveNotice(null);
                                        }}
                                        className="text-[10px] uppercase tracking-wider text-[#8B95A5] hover:text-white cursor-pointer"
                                    >
                                        Back to Live
                                    </button>
                                </div>
                            )}
                        </div>

                        {activeTvVideo && isTvPlaying ? (
                            <div className="my-auto w-full aspect-video rounded overflow-hidden border border-[#232A38] bg-black mt-3">
                                {activeYtId ? (
                                    <iframe
                                        key={activeTvVideo.id}
                                        src={`https://www.youtube.com/embed/${activeYtId}?autoplay=1&rel=0`}
                                        title={activeTvVideo.title}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                        className="w-full h-full border-0"
                                    />
                                ) : activeDirectSrc ? (
                                    <video
                                        key={activeTvVideo.id}
                                        src={activeDirectSrc}
                                        poster={resolveMediaSrc(activeTvVideo.thumbnail) || undefined}
                                        controls
                                        autoPlay
                                        playsInline
                                        className="w-full h-full object-contain bg-black"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-xs text-[#8B95A5]">
                                        <span>Unable to embed this video source.</span>
                                        <a
                                            href={activeTvVideo.video}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-[#22D3EE] hover:underline"
                                        >
                                            Open external link
                                        </a>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="my-auto flex flex-col items-center justify-center gap-3 py-12 text-center">
                                <button
                                    type="button"
                                    onClick={handlePlayLiveButton}
                                    aria-label="Play live stream"
                                    className="w-14 h-14 rounded-full border border-[#232A38] bg-[#0E131B]/90 hover:border-[#22D3EE] hover:text-[#22D3EE] flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <FaPlay className="ml-0.5 text-sm" />
                                </button>
                                <p className="text-[12px] tracking-[0.14em] text-[#8B95A5]">
                                    {liveNotice ?? "THE LIVE STREAM WILL APPEAR HERE"}
                                </p>
                            </div>
                        )}
                        <div className="h-2" />
                    </div>

                    <div className="bg-[#121722] border border-[#232A38] rounded-md p-4">
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-[12px] tracking-[0.18em] uppercase text-[#8B95A5]">
                                WATCH ON
                            </span>
                            <span className="text-[10px] tracking-[0.18em] uppercase text-[#8B95A5]">
                                {CHANNELS.length} FEEDS
                            </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                            {CHANNELS.map((ch) => {
                                const active = !isTvPlaying && activeChannel.id === ch.id;
                                return (
                                    <button
                                        key={ch.id}
                                        type="button"
                                        onClick={() => {
                                            setIsTvPlaying(false);
                                            setActiveTvVideo(null);
                                            setLiveNotice(null);
                                            setActiveChannel(ch);
                                        }}
                                        className={`group text-left rounded border p-3 transition-colors cursor-pointer ${
                                            active
                                                ? "bg-[#0E131B] border-[#22D3EE]"
                                                : "bg-[#0B0E14]/70 border-[#232A38] hover:border-[#8B95A5]/50"
                                        }`}
                                    >
                                        <div className=" flex flex-col items-center justify-center border-b border-[#232A38]/70 pb-2 mb-2">
                                            <span className="text-sm font-bold text-[#F3F4F6] tracking-wide">
                                                {ch.img}
                                            </span>
                                            <span className="text-[8px] tracking-widest text-[#8B95A5] uppercase">
                                                {ch.sublabel}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[10px]">
                                            <GoDotFill
                                                size={9}
                                                className={
                                                    active ? "text-[#22D3EE]" : "text-[#8B95A5]"
                                                }
                                            />
                                            <span
                                                className={
                                                    active
                                                        ? "text-[#F3F4F6] font-medium truncate"
                                                        : "text-[#8B95A5] truncate"
                                                }
                                            >
                                                {ch.name}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <aside className="lg:col-span-4 bg-[#121722] border border-[#232A38] rounded-md p-4 flex flex-col justify-between gap-4">
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <span className="w-0.75 h-4 bg-[#22D3EE] rounded-full" />
                                <h2 className="text-[16px] font-semibold tracking-[0.16em] uppercase">
                                    EIEV TV NEWS
                                </h2>
                            </div>
                            <span className="inline-flex items-center gap-1 text-[8px] tracking-widest uppercase text-[#33ee22]">
                                <GoDotFill size={9} />
                                UPDATING
                            </span>
                        </div>

                        {isTvLoading ? (
                            <div className="py-16 flex justify-center">
                                <div className="animate-spin w-5 h-5 border-2 border-[#22D3EE] border-t-transparent rounded-full" />
                            </div>
                        ) : isTvError ? (
                            <div className="py-10 text-center text-[11px] text-[#fca5a5]">
                                Failed to load EIEV TV videos.
                            </div>
                        ) : !featuredTv ? (
                            <div className="py-10 text-center text-[11px] text-[#8B95A5]">
                                No published EIEV TV videos yet.
                            </div>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    onClick={() => handleSelectTv(featuredTv)}
                                    className={`w-full text-left block mb-3 rounded overflow-hidden border bg-[#0E131B] cursor-pointer group ${
                                        activeTvVideo?.id === featuredTv.id && isTvPlaying
                                            ? "border-[#D92B4B]"
                                            : "border-[#232A38]"
                                    }`}
                                >
                                    <div className="relative h-44 bg-[#D6B2A8]/20">
                                        {featuredTv.thumbnail && (
                                            <img
                                                src={resolveMediaSrc(featuredTv.thumbnail)}
                                                alt={featuredTv.title}
                                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                        )}
                                        <span className="absolute top-2.5 left-2.5 w-6 h-6 rounded-full bg-[#0B0E14]/80 border border-white/20 flex items-center justify-center">
                                            <FaPlay className="text-[9px] ml-0.5" />
                                        </span>
                                        {featuredTv.duration && (
                                            <span className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] px-1.5 py-0.5 rounded tabular-nums">
                                                {featuredTv.duration}
                                            </span>
                                        )}
                                    </div>
                                    <div className="p-3">
                                        <h3 className="text-[12px] font-semibold leading-snug text-[#F3F4F6] line-clamp-2">
                                            {featuredTv.title}
                                        </h3>
                                        <p className="text-[11px] text-[#8B95A5] mt-1 tabular-nums">
                                            {formatRelativeOrDate(featuredTv.created_at)}
                                            {featuredTv.duration ? ` · ${featuredTv.duration}` : ""}
                                        </p>
                                    </div>
                                </button>

                                <div className="divide-y divide-[#232A38]">
                                    {sidebarTvItems.map((item) => {
                                        const selected =
                                            activeTvVideo?.id === item.id && isTvPlaying;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => handleSelectTv(item)}
                                                className={`w-full text-left py-3 px-2 flex items-start gap-3 transition-colors cursor-pointer ${
                                                    selected
                                                        ? "bg-[#D92B4B]/10 border-l-2 border-[#D92B4B]"
                                                        : "hover:bg-white/2"
                                                }`}
                                            >
                                                <div className="w-12 h-10 rounded bg-[#0E131B] border border-[#232A38] shrink-0 overflow-hidden relative flex items-center justify-center text-[#8B95A5]">
                                                    {item.thumbnail ? (
                                                        <img
                                                            src={resolveMediaSrc(item.thumbnail)}
                                                            alt={item.title}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <FaPlay className="text-[10px]" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[12px] font-medium text-[#F3F4F6] leading-snug line-clamp-2">
                                                        {item.title}
                                                    </p>
                                                    <p className="text-[10px] text-[#8B95A5] tabular-nums mt-0.5">
                                                        {formatRelativeOrDate(item.created_at)}
                                                        {item.duration ? ` · ${item.duration}` : ""}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>

                    <Link
                        to="/eiev-tv"
                        onClick={scrollToTop}
                        className="w-full py-1.5 rounded border border-[#232A38] bg-[#0E131B] hover:border-[#22D3EE] text-[10px] tracking-[0.18em] uppercase text-[#F3F4F6] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                        <span>ALL EIEV TV NEWS</span>
                        <FaArrowRight className="text-[9px]" />
                    </Link>
                </aside>
            </section>
            
            <EventCalendar/>
        </div>
    );
}