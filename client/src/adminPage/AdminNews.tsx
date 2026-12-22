import api from "@/lib/api";
import {  useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ChangeEvent, type SyntheticEvent } from "react";
import { FaChevronLeft, FaChevronRight, FaEdit, FaImage, FaPlus, FaTimes, FaTrash } from "react-icons/fa";
import { GoDotFill } from "react-icons/go";
import { toast } from "react-toastify";

type NewsStatus = "draft" | "published";

type News = {
  id: number;
  user_id: number;
  title: string;
  slug: string;
  desc: string;
  image: string;
  status: NewsStatus;
  created_at: string;
  updated_at: string;
};

type createNewsType = {
    title:string,
    desc:string,
    image:File | null,
    status:string,
}

type UpdateNewsType = createNewsType & {
    id: number;
};


type PaginatedResponse<T> = {
    current_page: number;
    data: T[];
    last_page: number;
    total: number;
};

export default function AdminNews() {
    const [page,setPage] = useState(1)
    const [isModalOpen,setIsModalOpen] = useState(false)
    const [title, setTitle] = useState("");
    const [desc, setDesc] = useState("");
    const [status, setStatus] = useState<NewsStatus>("published");
    const [image, setImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [editingNews, setEditingNews] = useState<News | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<News | null>(null);
    const queryClient = useQueryClient()

    const {data:news,isLoading,isError,isFetching} = useQuery<PaginatedResponse<News>>({
        queryKey:['news',page],
        queryFn: async()=>{
            const res = await api.get('all-news',{params:{page}})
            console.log(res.data)
            return res.data
        },
        placeholderData:(prev)=>prev
    })

    const {mutate:createNews,isPending:isCreatingNews} = useMutation({
        mutationFn:async(news:createNewsType)=>{
            if (!news.image) {
                throw new Error("Please select an image.");
            }
            const formData = new FormData()
            formData.append("title", news.title.trim());
            formData.append("desc", news.desc.trim());
            formData.append("status", news.status);
            if (news.image) {
                formData.append("image", news.image);
            }
            const res = await api.post('news',formData)
            return res.data
        },
        onSuccess:()=>{
            queryClient.invalidateQueries({queryKey:['news']})
            toast.success('News created successfully')
            setIsModalOpen(false)
            resetForm()
        },
        onError:(e:any)=>{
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
    })

    const { mutate: updateNews, isPending: isUpdatingNews } = useMutation({
        mutationFn: async (payload: UpdateNewsType) => {
            const formData = new FormData();
            formData.append("title", payload.title.trim());
            formData.append("desc", payload.desc.trim());
            formData.append("status", payload.status);
            if (payload.image) {
                formData.append("image", payload.image);
            }
            const res = await api.post(`news/${payload.id}`, formData);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["news"] });
            toast.success("News updated successfully");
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
        }
    });

    const { mutate: deleteNews, isPending: isDeletingNews } = useMutation({
        mutationFn: async (id: number) => {
            const res = await api.delete(`news/${id}`);
            return res.data;
        },
        onSuccess: () => {
            const remainingOnPage = (news?.data.length ?? 1) - 1;
            if (remainingOnPage === 0 && page > 1) {
                setPage((prev) => prev - 1);
            }
            queryClient.invalidateQueries({ queryKey: ["news"] });
            toast.success("News deleted successfully");
            setDeleteTarget(null);
        },
        onError: (e: any) =>{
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

    const resetForm = () => {
        setTitle("");
        setDesc("");
        setStatus("published");
        setImage(null);
        setPreviewUrl("");
    };

    const openCreateModal = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const openEditModal = (item: News) => {
        setEditingNews(item);
        setTitle(item.title);
        setDesc(item.desc);
        setStatus(item.status);
        setImage(null);
        setPreviewUrl(`${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${item.image}`);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        resetForm();
    };

    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        setImage(file);
        if (file) {
            setPreviewUrl(URL.createObjectURL(file));
        } else {
            setPreviewUrl("");
        }
    };

    const handleSubmit = (e: SyntheticEvent) => {
        e.preventDefault();
        if (editingNews) {
            updateNews({ id: editingNews.id, title, desc, status, image });
            return;
        }
        createNews({title,desc,status,image})
    };

    const items = news?.data ?? []
    const isSaving = isCreatingNews || isUpdatingNews;
    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#232A38] pb-4">
                <div>
                    <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#22D3EE]">
                        <GoDotFill size={9} />
                        <span>EDITORIAL DESK</span>
                    </div>
                    <h1 className="text-xl font-bold tracking-wide uppercase text-[#F3F4F6] mt-1">
                        News Management
                    </h1>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#D92B4B] hover:bg-red-600 text-white text-[11px] font-bold tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                    <FaPlus className="text-[10px]" />
                    <span>Add News</span>
                </button>
            </div>

            <div className="bg-[#121722] border border-[#232A38] rounded-md overflow-hidden">
                <div className="px-4 py-3 bg-[#0E131B] border-b border-[#232A38] flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-[#8B95A5]">
                    <span>TOTAL NEWS: {news?.total ?? 0}</span>
                    {isFetching && !isLoading && (
                        <span className="text-[#22D3EE]">SYNCING...</span>
                    )}
                </div>

                {isLoading ? (
                    <div className="p-10 flex justify-center">
                        <div className="animate-spin w-6 h-6 border-2 border-[#22D3EE] border-t-transparent rounded-full" />
                    </div>
                ) : isError ? (
                    <div className="p-8 text-center text-xs text-[#fca5a5]">
                        Failed to load news list.
                    </div>
                ) : items.length === 0 ? (
                    <div className="p-10 text-center text-xs text-[#8B95A5]">
                        No news articles yet. Click &ldquo;Add News&rdquo; to create one.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-[#232A38] bg-[#0E131B]/60 text-[10px] font-semibold tracking-[0.15em] uppercase text-[#8B95A5]">
                                    <th className="py-3 px-4">Article</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4">Slug</th>
                                    <th className="py-3 px-4">Created</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#232A38] text-xs">
                                {items.map((item) => (
                                    <tr key={item.id} className="hover:bg-white/2">
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={`${import.meta.env.VITE_BACKEND_ROOT_URL}storage/${item.image}`}
                                                    alt={item.title}
                                                    className="w-14 h-10 object-cover rounded border border-[#232A38] bg-[#0E131B] shrink-0"
                                                />
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-[#F3F4F6] truncate max-w-xs">
                                                        {item.title}
                                                    </p>
                                                    <p className="text-[11px] text-[#8B95A5] truncate max-w-xs">
                                                        {item.desc}
                                                    </p>
                                                </div>
                                            </div>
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
                                        <td className="py-3 px-4 text-[11px] text-[#8B95A5] font-mono">
                                            {item.slug}
                                        </td>
                                        <td className="py-3 px-4 text-[11px] text-[#8B95A5] tabular-nums">
                                            {new Date(item.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(item)}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#0E131B] hover:border-[#22D3EE] border border-[#232A38] text-[10px] font-semibold uppercase tracking-wider text-[#F3F4F6] cursor-pointer transition-colors"
                                                >
                                                    <FaEdit className="text-[#22D3EE]" />
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(item)}
                                                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#0E131B] hover:bg-[#D92B4B]/15 hover:border-[#D92B4B]/50 border border-[#232A38] text-[10px] font-semibold uppercase tracking-wider text-[#fca5a5] cursor-pointer transition-colors"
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

                {news && news.last_page > 1 && (
                    <div className="px-4 py-3 bg-[#0E131B] border-t border-[#232A38] flex items-center justify-between text-xs">
                        <span className="text-[11px] text-[#8B95A5] tabular-nums">
                            Page {news.current_page} of {news.last_page}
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
                                disabled={page >= news.last_page}
                                onClick={() =>
                                    setPage((p) => Math.min(news.last_page, p + 1))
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

            {isModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
                    <div className="w-full max-w-lg bg-[#121722] border border-[#232A38] rounded-md overflow-hidden shadow-2xl">
                        <div className="px-5 py-3.5 bg-[#0E131B] border-b border-[#232A38] flex items-center justify-between">
                            <h2 className="text-xs font-bold tracking-[0.16em] uppercase text-[#F3F4F6]">
                                {editingNews ? "Edit News" : "Create News"}
                            </h2>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="text-[#8B95A5] hover:text-white cursor-pointer"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 space-y-4">
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Enter news title..."
                                    className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#F3F4F6] focus:outline-none"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                    Description
                                </label>
                                <textarea
                                    rows={4}
                                    value={desc}
                                    onChange={(e) => setDesc(e.target.value)}
                                    placeholder="Enter description..."
                                    className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#F3F4F6] focus:outline-none resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                        Status
                                    </label>
                                    <select
                                        value={status}
                                        onChange={(e) =>
                                            setStatus(e.target.value as NewsStatus)
                                        }
                                        className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#F3F4F6] focus:outline-none"
                                    >
                                        <option value="published">Published</option>
                                        <option value="draft">Draft</option>
                                    </select>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]">
                                        Image {editingNews && "(optional)"}
                                    </label>
                                    <label className="flex items-center justify-center gap-2 w-full bg-[#0E131B] border border-dashed border-[#232A38] hover:border-[#22D3EE] rounded px-3 py-2 text-xs text-[#94A3B8] cursor-pointer transition-colors">
                                        <FaImage className="text-[#22D3EE]" />
                                        <span className="truncate">
                                            {image
                                                ? image.name
                                                : editingNews
                                                  ? "Replace image..."
                                                  : "Choose image..."}
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            </div>

                            {previewUrl && (
                                <div className="rounded border border-[#232A38] overflow-hidden bg-[#0E131B]">
                                    <img
                                        src={previewUrl}
                                        alt="Preview"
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
                                    disabled={isSaving}
                                    className="px-4 py-2 rounded bg-[#D92B4B] hover:bg-red-600 disabled:opacity-60 text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                                >
                                    {isSaving
                                        ? "Saving..."
                                        : editingNews
                                          ? "Update News"
                                          : "Save News"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {deleteTarget && (
                <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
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
                                    disabled={isDeletingNews}
                                    onClick={() => deleteNews(deleteTarget.id)}
                                    className="px-4 py-2 rounded bg-[#D92B4B] hover:bg-red-600 disabled:opacity-60 text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                                >
                                    {isDeletingNews ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
