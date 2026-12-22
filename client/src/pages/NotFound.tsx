import { useNavigate } from "react-router-dom";
import { GoDotFill } from "react-icons/go";
import { FaArrowLeft, FaPlay } from "react-icons/fa";


export default function NotFound() {
    const navigate = useNavigate();

    return (
        <section className="min-h-screen bg-[#0B0E14] text-[#F3F4F6] flex flex-col justify-between lg:px-16 md:px-8 px-4 py-8">
            {/* Top Status Bar */}
            <div className="flex items-center justify-between border-b border-[#232A38] pb-3.5">
                <div className="flex items-center gap-2.5">
                    <span className="w-0.75 h-5 bg-[#D92B4B] rounded-full" />
                    <span className="text-xs font-semibold tracking-[0.18em] uppercase text-[#F3F4F6]">
                        SIGNAL LOST
                    </span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#121722] border border-[#232A38] text-[10px] tracking-widest uppercase text-[#22D3EE]">
                    <GoDotFill size={9} />
                    <span>ERROR 404</span>
                </div>
            </div>

            <div className="my-auto py-12 flex justify-center">
                <div className="w-full max-w-2xl bg-[#121722] border border-[#232A38] rounded-md overflow-hidden">
                    <div className="px-4 py-2.5 bg-[#0E131B] border-b border-[#232A38] flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-[#8B95A5]">
                        <span>FEED // UNREACHABLE</span>
                        <span className="tabular-nums text-[#22D3EE]">NO CARRIER</span>
                    </div>

                    <div className="p-8 sm:p-12 text-center space-y-5 relative">
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#0E131B] border border-[#232A38] text-[#22D3EE] mx-auto">
                            <FaPlay className="text-sm ml-0.5 opacity-80" />
                        </div>

                        <div className="space-y-1.5">
                            <p className="text-6xl sm:text-7xl font-extrabold tracking-tight tabular-nums text-[#F3F4F6]">
                                404
                            </p>
                            <h1 className="text-sm sm:text-base font-semibold tracking-[0.14em] uppercase text-[#F3F4F6]">
                                PAGE OR BROADCAST NOT FOUND
                            </h1>
                            <p className="text-xs text-[#8B95A5] max-w-md mx-auto leading-relaxed">
                                The race feed, article, or route you requested may have moved,
                                expired, or never existed.
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">

                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#0E131B] hover:bg-[#171F2E] border border-[#232A38] text-[#F3F4F6] text-[10px] font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
                            >
                                <FaArrowLeft className="text-[10px]" />
                                <span>GO BACK</span>
                            </button>
                        </div>
                    </div>

                </div>
            </div>

            <div className="text-center text-[10px] tracking-[0.16em] uppercase text-[#8B95A5]">
                THE DIGITAL HOME OF EQUESTRIAN SPORTS
            </div>
        </section>
    );
}