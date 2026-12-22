import { useState } from "react";
import { FaFacebookF, FaInstagram, FaSearch, FaBars, FaTimes } from "react-icons/fa";
import { CiYoutube } from "react-icons/ci";
import { RiTiktokLine } from "react-icons/ri";
import { BsTwitterX } from "react-icons/bs";
import { GoDotFill } from "react-icons/go";
import { Link, NavLink } from "react-router-dom";
import Logo from "@/assets/logo/logo.png";

const navLinks = [
    { label: "HOME", to: "/" },
    { label: "ENDURANCE", to: "/endurance" },
    { label: "JUMPING", to: "/jumping" },
    { label: "FLAT RACING", to: "/flat-racing" },
    { label: "CAMEL RACING", to: "/camel-racing" },
    { label: "EQUINFC", to: "/equinfc" },
    { label: "EQUIN.C", to: "/equin-c" },
    { label: "EIEV.TV", to: "/eiev-tv" },
    { label: "NEWS", to: "/news" },
    { label: "CONTACT", to: "/contact" },
];

export default function Header() {
    const [menuOpen, setMenuOpen] = useState(false);

    const iconClass = "w-4 h-4 md:w-5 md:h-5 border border-gray-500 p-1 rounded cursor-pointer text-gray-500 hover:text-white hover:border-white transition-colors";

    const getDesktopNavClass = ({ isActive }: { isActive: boolean }) =>
        `relative py-4 text-[14px] tracking-wider whitespace-nowrap transition-colors duration-200
         after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-[#22D3EE]
         after:transition-transform after:duration-200 after:origin-left
         ${
             isActive
                 ? "text-white font-semibold after:scale-x-100"
                 : "text-gray-400 hover:text-white after:scale-x-0 hover:after:scale-x-100"
         }`;

    const getMobileNavClass = ({ isActive }: { isActive: boolean }) =>
        `text-[14px] tracking-wider py-2 px-3 rounded border-l-2 transition-colors ${
            isActive
                ? "text-white font-semibold bg-white/5 border-[#22D3EE]"
                : "text-gray-400 border-transparent hover:text-white hover:bg-white/5"
        }`;

    return (
        <header className="relative bg-[#0E131B] border-b border-[#232A38]">
            <div className="sd-color lg:px-16 md:px-8 px-4 py-1 flex items-center justify-between gap-2 border-b border-[#232A38]/60">
                <h1 className="text-gray-400 md:text-[14px] text-[10px] tracking-wider truncate">
                    THE DIGITAL HOME OF EQUESTRIAN SPORTS
                </h1>
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <FaInstagram className={iconClass} />
                    <CiYoutube className={iconClass} />
                    <FaFacebookF className={iconClass} />
                    <RiTiktokLine className={iconClass} />
                    <BsTwitterX className={iconClass} />
                </div>
            </div>

            <div className="lg:px-16 md:px-8 px-4 flex items-center justify-between gap-4 bg-[#0b0e14]">
                <div className="flex items-center gap-6">
                    <Link to="/" className="shrink-0 py-2">
                        <img src={Logo} alt="Logo" className=" w-16 md:w-20 lg:w-24" />
                    </Link>

                    <nav className="hidden lg:flex items-center gap-3">
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.label}
                                to={link.to}
                                end={link.to === "/"}
                                className={getDesktopNavClass}
                            >
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0 py-2">
                    <FaSearch className="w-5 h-5 border border-gray-500 p-1 rounded cursor-pointer text-gray-500" />
                    <button className="md:text-[14px] text-[8px] flex items-center gap-1 font-semibold bg-[#D92B4B] hover:bg-red-600 text-white px-1.5 md:px-3 py-1/5 rounded cursor-pointer whitespace-nowrap transition-colors">
                        <GoDotFill className="text-white" />
                        <span>WATCH LIVE</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label="Toggle navigation menu"
                        aria-expanded={menuOpen}
                        className="lg:hidden border border-gray-500 p-1.5 rounded text-gray-400 hover:text-white hover:border-white cursor-pointer transition-colors"
                    >
                        {menuOpen ? <FaTimes className="w-3 h-3" /> : <FaBars className="w-3 h-3" />}
                    </button>
                </div>
            </div>

            {menuOpen && (
                <nav className="lg:hidden bg-[#0E131B] border-t border-[#232A38] px-4 md:px-8 py-3 flex flex-col gap-1">
                    {navLinks.map((link) => (
                        <NavLink
                            key={link.label}
                            to={link.to}
                            end={link.to === "/"}
                            onClick={() => setMenuOpen(false)}
                            className={getMobileNavClass}
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
            )}
        </header>
    );
}