import { useState, type SyntheticEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaLock, FaEnvelope, FaArrowLeft } from "react-icons/fa";
import { GoDotFill } from "react-icons/go";
import Logo from "@/assets/logo/logo.png";
import { toast } from "react-toastify";
import api, { sanctum } from "@/lib/api";
import useAuthStore from "@/store/AuthStore";

export default function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const login = useAuthStore(state=>state.login)

    const handleSubmit = async(e: SyntheticEvent) => {
        e.preventDefault();
        setLoading(true)
        if (!email.trim() || !password.trim()) {
            toast.error("Please enter both email and password.");
            setLoading(false)
            return;
        }

        try {
            await sanctum.get('sanctum/csrf-cookie')
            const data = {email,password}
            const res = await api.post('admin-login',data)
            if(res.status === 200){
                login(res.data.user)
                setEmail("")
                setPassword("")
                navigate("/admin/dashboard",{replace:true})
            }
        } catch (error:any) {
            const errors = error.response?.data?.errors
                if (errors) {
                    Object.values(errors).flat().forEach((msg: any) => {
                        toast.error(String(msg))
                    })
                } else if (error.response?.data?.message) {
                    toast.error(error.response.data.message)
                } else {
                    toast.error("Something went wrong")
            }
        } finally{
            setLoading(false)
        }
    };

    return (
        <section className="min-h-screen bg-[#0B0E14] text-[#F3F4F6] flex flex-col justify-between lg:px-16 md:px-8 px-4 py-8">
            <div className="flex items-center justify-between">
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#8B95A5] hover:text-[#F3F4F6] transition-colors"
                >
                    <FaArrowLeft className="text-[10px]" />
                    <span>BACK TO HOME</span>
                </Link>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#121722] border border-[#232A38] text-[9px] tracking-widest uppercase text-[#22D3EE]">
                    <GoDotFill size={9} />
                    <span>SECURE ACCESS</span>
                </div>
            </div>

            <div className="my-auto py-10 flex justify-center">
                <div className="w-full max-w-md bg-[#121722] border border-[#232A38] rounded-md overflow-hidden shadow-2xl">
                    {/* Card Header */}
                    <div className="px-6 py-5 bg-[#0E131B] border-b border-[#232A38] flex flex-col items-center text-center gap-2">
                        <img src={Logo} alt="Logo" className="w-24" />
                        <p className="text-[10px] tracking-[0.2em] uppercase text-[#8B95A5]">
                            THE DIGITAL HOME OF EQUESTRIAN SPORTS
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        <div className="space-y-1">
                            <h1 className="text-base font-bold tracking-widest uppercase text-[#F3F4F6]">
                                Sign In
                            </h1>
                            <p className="text-[13px] text-[#8B95A5]">
                                Enter your credentials to access live feeds and race updates.
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="email"
                                className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]"
                            >
                                Email Address
                            </label>
                            <div className="relative">
                                <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B95A5] text-xs" />
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="name@example.com"
                                    autoComplete="email"
                                    className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded px-9 py-2.5 text-xs text-[#F3F4F6] placeholder:text-[#64748B] focus:outline-none transition-colors"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="password"
                                className="block text-[10px] font-semibold tracking-[0.14em] uppercase text-[#94A3B8]"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B95A5] text-xs" />
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    className="w-full bg-[#0E131B] border border-[#232A38] focus:border-[#22D3EE] rounded pl-9 pr-10 py-2.5 text-xs text-[#F3F4F6] placeholder:text-[#64748B] focus:outline-none transition-colors"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B95A5] hover:text-[#F3F4F6] cursor-pointer transition-colors"
                                >
                                    {showPassword ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 rounded bg-[#D92B4B] hover:bg-red-600 disabled:opacity-60 text-white text-[11px] font-bold tracking-[0.16em] uppercase transition-colors cursor-pointer"
                        >
                            {loading ? "Signing In..." : "Sign In"}
                        </button>
                    </form>
                </div>
            </div>

            <div className="text-center text-[9px] tracking-[0.18em] uppercase text-[#64748B]">
                © {new Date().getFullYear()} EIEV.TV · All Rights Reserved
            </div>
        </section>
    );
}