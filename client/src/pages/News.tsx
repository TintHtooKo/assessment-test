import { useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaChevronLeft, FaChevronRight, FaTimes } from "react-icons/fa";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type NewsStatus = "draft" | "published";

type NewsItem = {
    id: number;
    user_id: number;
    title: string;
    slug: string;
    desc: string;
    image: string;
    status: NewsStatus;
    created_at: string;
    updated_at: string;
}

type PaginatedResponse<T> = {
    current_page: number;
    data: T[];
    last_page: number;
    total: number;
};
const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

export default function News() {
    const [page,_] = useState(1)
    const [archivePage, setArchivePage] = useState(1);
    const [isArchiveOpen, setIsArchiveOpen] = useState(false);
    const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null)

    const { data, isLoading, isError, isFetching } = useQuery<PaginatedResponse<NewsItem>>({
        queryKey: ["public-news", page],
        queryFn: async () => {
            const res = await api.get("news", { params: { page } });
            return res.data;
        },
        placeholderData: (prev) => prev,
    });

    const {data: archiveData,isLoading: isArchiveLoading,isFetching: isArchiveFetching} = useQuery<PaginatedResponse<NewsItem>>({
        queryKey: ["public-news-archive", archivePage],
        queryFn: async () => {
            const res = await api.get("news", {
                params: { page: archivePage, per_page: 15 },
            });
            return res.data;
        },
        enabled: isArchiveOpen,
        placeholderData: (prev) => prev,
    });

    const items = data?.data ?? [];
    const heroArticle = items[0] ?? null;
    const gridArticles = items.slice(1, 3);
    const compactArticles = items.slice(3, 6);
    const archiveItems = archiveData?.data ?? [];

    const openArchiveModal = () => {
        setArchivePage(1);
        setIsArchiveOpen(true);
    };

    return (
        <section className="min-h-screen bg-[#0B0E14] border-b border-[#232A38] text-[#F3F4F6] lg:px-16 md:px-8 px-4 py-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#232A38] pb-3.5">
                <div className="flex items-center gap-2.5">
                    <span className="w-0.75 h-5 bg-[#38BDF8] rounded-full" />
                    <h1 className="lg:text-lg md:text-md text-sm font-bold tracking-[0.08em] uppercase">
                        NEWS
                    </h1>
                    {isFetching && !isLoading && (
                        <span className="text-[10px] tracking-[0.16em] uppercase text-[#38BDF8]">
                            Syncing...
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    onClick={openArchiveModal}
                    className="group inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#94A3B8] hover:text-[#F3F4F6] transition-colors cursor-pointer"
                >
                    <span>ALL NEWS</span>
                    <FaArrowRight className="text-[9px] transition-transform duration-200 group-hover:translate-x-1" />
                </button>
            </div>

            {isLoading ? (
                <div className="py-24 flex justify-center">
                    <div className="animate-spin w-6 h-6 border-2 border-[#38BDF8] border-t-transparent rounded-full" />
                </div>
            ) : isError ? (
                <div className="bg-[#121722] border border-[#232A38] rounded-md p-10 text-center text-xs text-[#fca5a5]">
                    Failed to load news articles. Please try again later.
                </div>
            ) : !heroArticle ? (
                <div className="bg-[#121722] border border-[#232A38] rounded-md p-10 text-center text-xs text-[#8B95A5]">
                    No published news articles yet.
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    <div className="lg:col-span-6 flex flex-col gap-3">
                        <article
                            onClick={() => setSelectedArticle(heroArticle)}
                            className="relative rounded-md overflow-hidden border border-[#232A38] bg-[#121722] h-95 sm:h-115 lg:h-127.5 group cursor-pointer"
                        >
                            <img
                                src={`${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${heroArticle.image}`}
                                alt={heroArticle.title}
                                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                        </article>

                        <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#0E131B] border border-[#232A38] text-[10px] font-semibold tracking-[0.16em] uppercase text-[#F3F4F6]">
                                NEWS
                            </span>
                            <span className="px-2.5 py-0.5 rounded bg-[#0E131B] border border-[#232A38] text-[10px] text-[#94A3B8] tabular-nums">
                                {formatDate(heroArticle.created_at)}
                            </span>
                        </div>
                    </div>

                    <div className="lg:col-span-6 flex flex-col justify-between gap-4 lg:h-127.5">
                        {gridArticles.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {gridArticles.map((item) => (
                                    <article
                                        key={item.id}
                                        onClick={() => setSelectedArticle(item)}
                                        className="bg-[#121722] border border-[#232A38] hover:border-[#38BDF8]/50 rounded-md overflow-hidden flex flex-col transition-colors cursor-pointer group"
                                    >
                                        <div className="h-36 sm:h-40 overflow-hidden bg-[#0E131B]">
                                            <img
                                                src={`${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${item.image}`}
                                                alt={item.title}
                                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                        </div>
                                        <div className="p-3.5 flex-1 flex flex-col justify-center gap-1">
                                            <span className="text-[9px] font-semibold tracking-[0.18em] uppercase text-[#38BDF8]">
                                                NEWS
                                            </span>
                                            <h2 className="text-xs sm:text-[13px] font-semibold leading-snug text-[#F3F4F6] line-clamp-2">
                                                {item.title}
                                            </h2>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}

                        {compactArticles.length > 0 && (
                            <div className="bg-[#121722] border border-[#232A38] rounded-md divide-y divide-[#232A38] flex-1 flex flex-col justify-between">
                                {compactArticles.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setSelectedArticle(item)}
                                        className="w-full flex-1 text-left px-4 py-2.5 flex items-center justify-between gap-4 hover:bg-white/3 transition-colors cursor-pointer"
                                    >
                                        <div className="min-w-0">
                                            <span className="block text-[9px] font-semibold tracking-[0.18em] uppercase text-[#38BDF8]">
                                                NEWS
                                            </span>
                                            <p className="text-xs sm:text-[13px] font-semibold text-[#F3F4F6] truncate mt-0.5">
                                                {item.title}
                                            </p>
                                        </div>
                                        <img
                                            src={`${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${item.image}`}
                                            alt={item.title}
                                            className="w-20 h-12 rounded object-cover border border-[#232A38] shrink-0 bg-[#0E131B]"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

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
                                <span className="w-0.75 h-4 bg-[#38BDF8] rounded-full" />
                                <h2 className="text-xs font-bold tracking-[0.16em] uppercase text-[#F3F4F6]">
                                    ALL NEWS ARCHIVE
                                </h2>
                                <span className="text-[10px] tracking-[0.14em] uppercase text-[#8B95A5] tabular-nums">
                                    ({archiveData?.total ?? 0})
                                </span>
                                {isArchiveFetching && !isArchiveLoading && (
                                    <span className="text-[10px] tracking-[0.14em] uppercase text-[#38BDF8]">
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
                                    <div className="animate-spin w-6 h-6 border-2 border-[#38BDF8] border-t-transparent rounded-full" />
                                </div>
                            ) : archiveItems.length === 0 ? (
                                <div className="p-10 text-center text-xs text-[#8B95A5]">
                                    No news articles found.
                                </div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 bg-[#0E131B] border-b border-[#232A38] text-[10px] font-semibold tracking-[0.15em] uppercase text-[#8B95A5]">
                                        <tr>
                                            <th className="py-3 px-4">Article</th>
                                            <th className="py-3 px-4 hidden sm:table-cell">Date</th>
                                            <th className="py-3 px-4 text-right">Read</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#232A38] text-xs">
                                        {archiveItems.map((article) => (
                                            <tr
                                                key={article.id}
                                                onClick={() => {
                                                    setIsArchiveOpen(false);
                                                    setSelectedArticle(article);
                                                }}
                                                className="hover:bg-white/3 transition-colors cursor-pointer"
                                            >
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={`${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${article.image}`}
                                                            alt={article.title}
                                                            className="w-16 h-11 rounded object-cover border border-[#232A38] bg-[#0E131B] shrink-0"
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-[#F3F4F6] line-clamp-1">
                                                                {article.title}
                                                            </p>
                                                            <p className="text-[11px] text-[#8B95A5] line-clamp-1">
                                                                {article.desc}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-[11px] text-[#94A3B8] tabular-nums whitespace-nowrap hidden sm:table-cell">
                                                    {formatDate(article.created_at)}
                                                </td>
                                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                                                        Open <FaArrowRight className="text-[9px]" />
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

            {selectedArticle && (
                <div
                    onClick={() => setSelectedArticle(null)}
                    className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="max-w-xl w-full bg-[#121722] border border-[#232A38] rounded-md overflow-hidden"
                    >
                        <img
                            src={`${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${selectedArticle.image}`}
                            alt={selectedArticle.title}
                            className="w-full h-56 object-cover bg-[#0E131B]"
                        />
                        <div className="p-5 space-y-3">
                            <div className="flex items-center justify-between text-[10px] tracking-widest uppercase text-[#8B95A5]">
                                <span className="text-[#38BDF8] font-semibold">
                                    NEWS
                                </span>
                                <span className="tabular-nums">
                                    {formatDate(selectedArticle.created_at)}
                                </span>
                            </div>
                            <h2 className="text-base font-bold text-[#F3F4F6] leading-snug">
                                {selectedArticle.title}
                            </h2>
                            <p className="text-xs text-[#94A3B8] leading-relaxed whitespace-pre-line">
                                {selectedArticle.desc}
                            </p>
                            <div className="pt-2 flex items-center justify-between">
                                <Link
                                    to="/eiev-tv"
                                    className="text-[10px] font-semibold tracking-widest uppercase text-[#38BDF8] hover:underline"
                                >
                                    WATCH COVERAGE ON EIEV TV
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setSelectedArticle(null)}
                                    className="px-3 py-1.5 rounded bg-[#0E131B] border border-[#232A38] text-[10px] uppercase tracking-wider text-[#F3F4F6] cursor-pointer"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}