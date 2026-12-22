import api from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ChangeEvent, type SyntheticEvent } from "react";
import {
    FaChevronLeft,
    FaChevronRight,
    FaEdit,
    FaFilm,
    FaImage,
    FaLink,
    FaPlus,
    FaTimes,
    FaTrash,
    FaYoutube,
} from "react-icons/fa";
import { GoDotFill } from "react-icons/go";
import { toast } from "react-toastify";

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

type SaveTvPayload = {
    id?: number;
    title: string;
    source_type: SourceType;
    videoFile: File | null;
    videoUrl: string;
    thumbnailFile: File | null;
    thumbnailUrl: string;
    duration: string;
    status: TvStatus;
};

type PaginatedResponse<T> = {
    current_page: number;
    data: T[];
    last_page: number;
    total: number;
};

const resolveMediaSrc = (value: string | null | undefined) => {
    if (!value) return "";
    if (value.startsWith("http://") || value.startsWith("https://")) return value;
    return `${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${value}`;
};

const extractYouTubeId = (url: string): string | null => {
    const match = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return match?.[1] ?? null;
};

const formatDuration = (seconds: number): string => {
    if (!Number.isFinite(seconds) || seconds <= 0) return "";
    const totalSec = Math.floor(seconds);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
        return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${mins}:${String(secs).padStart(2, "0")}`;
};

const extractVideoMetadata = (
    file: File
): Promise<{ duration: string; frameFile: File | null }> =>
    new Promise((resolve) => {
        const objectUrl = URL.createObjectURL(file);
        const video = document.createElement("video");
        video.preload = "metadata";
        video.muted = true;
        video.playsInline = true;
        video.src = objectUrl;

        let durationText = "";

        const cleanup = () => {
            video.removeAttribute("src");
            video.load();
            URL.revokeObjectURL(objectUrl);
        };

        video.onloadedmetadata = () => {
            durationText = formatDuration(video.duration);
            const seekTime = Math.min(1, Math.max(0.2, (video.duration || 1) * 0.1));
            video.currentTime = seekTime;
        };

        video.onseeked = () => {
            try {
                const canvas = document.createElement("canvas");
                canvas.width = video.videoWidth || 640;
                canvas.height = video.videoHeight || 360;
                const ctx = canvas.getContext("2d");
                if (ctx) {
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    canvas.toBlob(
                        (blob) => {
                            const frameFile = blob
                                ? new File([blob], `${file.name.replace(/\.[^.]+$/, "")}-thumb.jpg`, {
                                      type: "image/jpeg",
                                  })
                                : null;
                            cleanup();
                            resolve({ duration: durationText, frameFile });
                        },
                        "image/jpeg",
                        0.82
                    );
                    return;
                }
            } catch {
                // fallback below
            }
            cleanup();
            resolve({ duration: durationText, frameFile: null });
        };

        video.onerror = () => {
            cleanup();
            resolve({ duration: durationText, frameFile: null });
        };
    });

const notifyApiError = (e: any, fallback: string) => {
    const errors = e?.response?.data?.errors;
    if (errors) {
        Object.values(errors).forEach((messages) => {
            (messages as string[]).forEach((message) => toast.error(message));
        });
        return;
    }
    toast.error(e?.response?.data?.message || fallback);
};

export default function AdminTv() {
    const [page, setPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<EievItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<EievItem | null>(null);

    const [title, setTitle] = useState("");
    const [sourceType, setSourceType] = useState<SourceType>("upload");
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState("");
    const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
    const [autoThumbFile, setAutoThumbFile] = useState<File | null>(null);
    const [thumbnailUrl, setThumbnailUrl] = useState("");
    const [duration, setDuration] = useState("");
    const [status, setStatus] = useState<TvStatus>("published");
    const [previewThumb, setPreviewThumb] = useState("");
    const [isDetectingMeta, setIsDetectingMeta] = useState(false);

    const queryClient = useQueryClient();

    const { data, isLoading, isError, isFetching } = useQuery<PaginatedResponse<EievItem>>({
        queryKey: ["admin-eiev-tv", page],
        queryFn: async () => {
            const res = await api.get("all-eiev", { params: { page } });
            return res.data;
        },
        placeholderData: (prev) => prev,
    });

    const resetForm = () => {
        setEditingItem(null);
        setTitle("");
        setSourceType("upload");
        setVideoFile(null);
        setVideoUrl("");
        setThumbnailFile(null);
        setAutoThumbFile(null);
        setThumbnailUrl("");
        setDuration("");
        setStatus("published");
        setPreviewThumb("");
    };

    const openCreateModal = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const openEditModal = (item: EievItem) => {
        setEditingItem(item);
        setTitle(item.title);
        setSourceType(item.source_type);
        setVideoFile(null);
        setVideoUrl(item.source_type === "upload" ? "" : item.video);
        setThumbnailFile(null);
        setAutoThumbFile(null);
        setThumbnailUrl(
            item.thumbnail && item.thumbnail.startsWith("http") ? item.thumbnail : ""
        );
        setDuration(item.duration ?? "");
        setStatus(item.status);
        setPreviewThumb(resolveMediaSrc(item.thumbnail));
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        resetForm();
    };

    const { mutate: saveTv, isPending: isSaving } = useMutation({
        mutationFn: async (payload: SaveTvPayload) => {
            const formData = new FormData();
            formData.append("title", payload.title.trim());
            formData.append("source_type", payload.source_type);
            formData.append("status", payload.status);
            if (payload.duration.trim()) {
                formData.append("duration", payload.duration.trim());
            }

            if (payload.source_type === "upload") {
                if (payload.videoFile) {
                    formData.append("video", payload.videoFile);
                }
            } else {
                formData.append("video", payload.videoUrl.trim());
            }

            const chosenThumbFile = payload.thumbnailFile ?? autoThumbFile;
            if (chosenThumbFile) {
                formData.append("thumbnail", chosenThumbFile);
            } else if (payload.thumbnailUrl.trim()) {
                formData.append("thumbnail_url", payload.thumbnailUrl.trim());
            }

            if (payload.id) {
                const res = await api.post(`eiev/${payload.id}`, formData);
                return res.data;
            }

            const res = await api.post("eiev", formData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin-eiev-tv"] });
            queryClient.invalidateQueries({ queryKey: ["public-eiev-tv"] });
            toast.success(editingItem ? "Video updated successfully" : "Video created successfully");
            closeModal();
        },
        onError: (e: any) => {
            console.log(e.response)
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
        }
    });

    const { mutate: deleteTv, isPending: isDeleting } = useMutation({
        mutationFn: async (id: number) => {
            const res = await api.delete(`eiev/${id}`);
            return res.data;
        },
        onSuccess: () => {
            const remaining = (data?.data.length ?? 1) - 1;
            if (remaining === 0 && page > 1) {
                setPage((p) => p - 1);
            }
            queryClient.invalidateQueries({ queryKey: ["admin-eiev-tv"] });
            queryClient.invalidateQueries({ queryKey: ["public-eiev-tv"] });
            toast.success("Video deleted successfully");
            setDeleteTarget(null);
        },
        onError: (e: any) => notifyApiError(e, "Failed to delete video"),
    });

    const handleVideoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setVideoFile(file);
        setAutoThumbFile(null);

        if (!file) return;

        setIsDetectingMeta(true);
        const meta = await extractVideoMetadata(file);
        setIsDetectingMeta(false);

        if (meta.duration) {
            setDuration(meta.duration);
        }

        if (!thumbnailFile && meta.frameFile) {
            setAutoThumbFile(meta.frameFile);
            setPreviewThumb(URL.createObjectURL(meta.frameFile));
        }
    };

    const handleVideoUrlChange = (value: string) => {
        setVideoUrl(value);
        if (sourceType === "youtube") {
            const ytId = extractYouTubeId(value);
            if (ytId) {
                const ytThumb = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
                if (!thumbnailFile) {
                    setThumbnailUrl(ytThumb);
                    setPreviewThumb(ytThumb);
                }
            }
        }
    };

    const handleThumbnailChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setThumbnailFile(file);
        if (file) {
            setThumbnailUrl("");
            setPreviewThumb(URL.createObjectURL(file));
        } else if (autoThumbFile) {
            setPreviewThumb(URL.createObjectURL(autoThumbFile));
        } else if (editingItem?.thumbnail) {
            setPreviewThumb(resolveMediaSrc(editingItem.thumbnail));
        } else {
            setPreviewThumb("");
        }
    };

    const handleSubmit = (e: SyntheticEvent) => {
        e.preventDefault();

        if (!title.trim()) {
            toast.error("Please enter a video title.");
            return;
        }

        if (sourceType === "upload") {
            if (!editingItem && !videoFile) {
                toast.error("Please choose a video file.");
                return;
            }
        } else if (!videoUrl.trim()) {
            toast.error("Please enter a video URL.");
            return;
        }

        saveTv({
            id: editingItem?.id,
            title,
            source_type: sourceType,
            videoFile,
            videoUrl,
            thumbnailFile,
            thumbnailUrl,
            duration,
            status,
        });
    };

    const items = data?.data ?? [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#232A38] pb-4">
                <div>
                    <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#D92B4B]">
                        <GoDotFill size={9} />
                        <span>BROADCAST STUDIO</span>
                    </div>
                    <h1 className="text-xl font-bold tracking-wide uppercase text-[#F3F4F6] mt-1">
                        EIEV TV Management
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#D92B4B] hover:bg-red-600 text-white text-[11px] font-bold tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                    <FaPlus className="text-[10px]" />
                    <span>Add Video</span>
                </button>
            </div>

            {/* Table Card */}
            <div className="bg-[#121722] border border-[#232A38] rounded-md overflow-hidden">
                <div className="px-4 py-3 bg-[#0E131B] border-b border-[#232A38] flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-[#8B95A5]">
                    <span>TOTAL VIDEOS: {data?.total ?? 0}</span>
                    {isFetching && !isLoading && (
                        <span className="text-[#22D3EE]">SYNCING...</span>
                    )}
                </div>

                {isLoading ? (
                    <div className="p-10 flex justify-center">
                        <div className="animate-spin w-6 h-6 border-2 border-[#D92B4B] border-t-transparent rounded-full" />
                    </div>
                ) : isError ? (
                    <div className="p-8 text-center text-xs text-[#fca5a5]">
                        Failed to load EIEV TV videos.
                    </div>
                ) : items.length === 0 ? (
                    <div className="p-10 text-center text-xs text-[#8B95A5]">
                        No videos yet. Click &ldquo;Add Video&rdquo; to publish one.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-[#232A38] bg-[#0E131B]/60 text-[10px] font-semibold tracking-[0.15em] uppercase text-[#8B95A5]">
                                    <th className="py-3 px-4">Video</th>
                                    <th className="py-3 px-4">Source</th>
                                    <th className="py-3 px-4">Duration</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232A38] text-xs">
                                {items.map((item) => (
                                    <tr key={item.id} className="hover:bg-white/2">
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className="relative w-16 h-11 rounded overflow-hidden border border-[#232A38] bg-[#0E131B] shrink-0">
                                                    {item.thumbnail ? (
                                                        <img
                                                            src={resolveMediaSrc(item.thumbnail)}
                                                            alt={item.title}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-[#8B95A5]">
                                                            <FaFilm />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-[#F3F4F6] truncate max-w-xs">
                                                        {item.title}
                                                    </p>
                                                    <p className="text-[11px] text-[#8B95A5] font-mono truncate max-w-xs">
                                                        {item.video}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4">
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0E131B] border border-[#232A38] text-[10px] uppercase tracking-wider text-[#94A3B8]">
                                                {item.source_type === "youtube" && (
                                                    <FaYoutube className="text-[#D92B4B]" />
                                                )}
                                                {item.source_type === "url" && (
                                                    <FaLink className="text-[#22D3EE]" />
                                                )}
                                                {item.source_type === "upload" && (
                                                    <FaFilm className="text-[#22D3EE]" />
                                                )}
                                                {item.source_type}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-[11px] text-[#94A3B8] font-mono tabular-nums">
                                            {item.duration || "--:--"}
                                        </td>
                                        <td className="py-3 px-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
                                                    item.status === "published"
                                                        ? "bg-[#22D3EE]/10 text-[#22D3EE] border-[#22D3EE]/30"
                                                        : "bg-[#0E131B] text-[#8B95A5] border-[#232A38]"
                                                }`}
                                            >
                                                <GoDotFill size={8} />
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(item)}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#0E131B] hover:border-[#22D3EE] border border-[#232A38] text-[10px] font-semibold uppercase tracking-wider text-[#F3F4F6] cursor-pointer"
                                                >
                                                    <FaEdit className="text-[#22D3EE]" />
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(item)}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#0E131B] hover:bg-[#D92B4B]/15 hover:border-[#D92B4B]/50 border border-[#232A38] text-[10px] font-semibold uppercase tracking-wider text-[#fca5a5] cursor-pointer"
                                                >
                                                    <FaTrash />
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {data && data.last_page > 1 && (
                    <div className="px-4 py-3 bg-[#0E131B] border-t border-[#232A38] flex items-center justify-between text-xs">
                        <span className="text-[11px] text-[#8B95A5] tabular-nums">
                            Page {data.current_page} of {data.last_page}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#121722] border border-[#232A38] disabled:opacity-40 text-[11px] cursor-pointer"
                            >
                                <FaChevronLeft className="text-[10px]" />
                                Prev
                            </button>
                            <button
                                type="button"
                                disabled={page >= data.last_page}
                                onClick={() =>
                                    setPage((p) => Math.min(data.last_page, p + 1))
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

            {/* Create / Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                    <div className="w-full max-w-xl max-h-[90vh] bg-[#121722] border border-[#232A38] rounded-md overflow-hidden flex flex-col shadow-2xl">
                        <div className="px-5 py-3.5 bg-[#0E131B] border-b border-[#232A38] flex items-center justify-between">
                            <h2 className="text-xs font-bold tracking-[0.16em] uppercase text-[#F3F4F6]">
                                {editingItem ? "Edit EIEV TV Video" : "Add EIEV TV Video"}
                            </h2>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="text-[#8B95A5] hover:text-white cursor-pointer"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Beyond The Ride — Stories from Lebanon"
                                    className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#F3F4F6] focus:outline-none"
                                />
                            </div>

                            {/* Source Type */}
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                    Video Source
                                </label>
                                <div className="grid grid-cols-3 gap-2">
                                    {(["upload", "youtube", "url"] as SourceType[]).map((type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => {
                                                setSourceType(type);
                                                setVideoFile(null);
                                                setAutoThumbFile(null);
                                            }}
                                            className={`py-2 px-3 rounded border text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                                                sourceType === type
                                                    ? "bg-[#D92B4B]/15 border-[#D92B4B] text-[#F3F4F6]"
                                                    : "bg-[#0E131B] border-[#232A38] text-[#8B95A5]"
                                            }`}
                                        >
                                            {type === "upload"
                                                ? "Custom Upload"
                                                : type === "youtube"
                                                  ? "YouTube Link"
                                                  : "Direct URL"}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {sourceType === "upload" ? (
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                        Video File {editingItem && "(optional)"}
                                    </label>
                                    <label className="flex items-center justify-center gap-2 w-full bg-[#0E131B] border border-dashed border-[#232A38] hover:border-[#22D3EE] rounded px-3 py-3 text-xs text-[#94A3B8] cursor-pointer">
                                        <FaFilm className="text-[#22D3EE]" />
                                        <span className="truncate">
                                            {videoFile
                                                ? videoFile.name
                                                : editingItem
                                                  ? "Replace MP4/WebM file..."
                                                  : "Choose MP4 / WebM / MOV..."}
                                        </span>
                                        <input
                                            type="file"
                                            accept="video/mp4,video/webm,video/quicktime"
                                            onChange={handleVideoFileChange}
                                            className="hidden"
                                        />
                                    </label>
                                    {isDetectingMeta && (
                                        <p className="text-[10px] text-[#22D3EE]">
                                            Detecting duration &amp; capturing thumbnail frame...
                                        </p>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                        {sourceType === "youtube" ? "YouTube URL" : "Direct Video URL"}
                                    </label>
                                    <input
                                        type="url"
                                        value={videoUrl}
                                        onChange={(e) => handleVideoUrlChange(e.target.value)}
                                        placeholder={
                                            sourceType === "youtube"
                                                ? "https://www.youtube.com/watch?v=..."
                                                : "https://example.com/stream.mp4"
                                        }
                                        className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#F3F4F6] focus:outline-none"
                                    />
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                        Duration (Auto / Manual)
                                    </label>
                                    <input
                                        type="text"
                                        value={duration}
                                        onChange={(e) => setDuration(e.target.value)}
                                        placeholder="e.g. 5:57"
                                        className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#F3F4F6] font-mono focus:outline-none"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                        Status
                                    </label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value as TvStatus)}
                                        className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#F3F4F6] focus:outline-none"
                                    >
                                        <option value="published">Published</option>
                                        <option value="draft">Draft</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                        Thumbnail Upload (Fallback Auto)
                                    </label>
                                    <label className="flex items-center justify-center gap-2 w-full bg-[#0E131B] border border-dashed border-[#232A38] hover:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#94A3B8] cursor-pointer">
                                        <FaImage className="text-[#22D3EE]" />
                                        <span className="truncate">
                                            {thumbnailFile
                                                ? thumbnailFile.name
                                                : autoThumbFile
                                                  ? "Auto frame ready"
                                                  : "Choose thumbnail..."}
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleThumbnailChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                        Thumbnail URL (Optional)
                                    </label>
                                    <input
                                        type="url"
                                        value={thumbnailUrl}
                                        onChange={(e) => {
                                            setThumbnailUrl(e.target.value);
                                            if (!thumbnailFile) {
                                                setPreviewThumb(e.target.value);
                                            }
                                        }}
                                        placeholder="https://img.youtube.com/vi/.../hqdefault.jpg"
                                        className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#F3F4F6] focus:outline-none"
                                    />
                                </div>
                            </div>

                            {previewThumb && (
                                <div className="rounded border border-[#232A38] overflow-hidden bg-[#0E131B]">
                                    <img
                                        src={previewThumb}
                                        alt="Thumbnail preview"
                                        className="w-full h-36 object-cover"
                                    />
                                </div>
                            )}

                            <div className="pt-2 flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 rounded bg-[#0E131B] border border-[#232A38] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving || isDetectingMeta}
                                    className="px-4 py-2 rounded bg-[#D92B4B] hover:bg-red-600 disabled:opacity-60 text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                                >
                                    {isSaving
                                        ? "Saving..."
                                        : editingItem
                                          ? "Update Video"
                                          : "Save Video"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                    <div className="w-full max-w-sm bg-[#121722] border border-[#232A38] rounded-md overflow-hidden shadow-2xl">
                        <div className="px-5 py-3.5 bg-[#0E131B] border-b border-[#232A38] flex items-center justify-between">
                            <h2 className="text-xs font-bold tracking-[0.16em] uppercase text-[#F3F4F6]">
                                Confirm Delete
                            </h2>
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="text-[#8B95A5] hover:text-white cursor-pointer"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="p-5 space-y-4 text-xs">
                            <p className="text-[#94A3B8]">
                                Delete{" "}
                                <span className="font-semibold text-[#F3F4F6]">
                                    {deleteTarget.title}
                                </span>
                                ? This action cannot be undone.
                            </p>

                            <div className="flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setDeleteTarget(null)}
                                    className="px-4 py-2 rounded bg-[#0E131B] border border-[#232A38] text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    disabled={isDeleting}
                                    onClick={() => deleteTv(deleteTarget.id)}
                                    className="px-4 py-2 rounded bg-[#D92B4B] hover:bg-red-600 disabled:opacity-60 text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                                >
                                    {isDeleting ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}