import EievVillage from '@/assets/partners/eiev-village.png'
import DotCom from '@/assets/partners/dotcom.png'
import EievMedia from '@/assets/partners/eiev-media.png'
import Alfares from '@/assets/partners/alfares.png'

import PresidentCup from '@/assets/partners/president-cup.png'
import AbuDhabiFestival from '@/assets/partners/abu-dhabi-festival.png'
import Ladies from '@/assets/partners/ladies-endurance-cup.png'
import Mbm from '@/assets/partners/mbm-endurance-cup.png'
import Zayed from '@/assets/partners/zayed-bin-mansoor-cup.png'
import Fatma from '@/assets/partners/fatma-bint-mansoor-cup.png'
import Emirate from '@/assets/partners/emirates-arabian-horses-cup.png'
import Eid from '@/assets/partners/eid-al-etihad-cup.png'
import AlWathba from '@/assets/partners/al-wathba-stables.png'
import Yas from '@/assets/partners/yas-racing.png'
import Buzzen from '@/assets/partners/buzzen.png'
import Partner from '@/assets/partners/partner-icon.png'

import Logo from '@/assets/logo/logo.png'
import { Link } from 'react-router-dom'


export default function Footer() {
    const scrollToTop =()=>{
        window.scrollTo({
            top:0,
            behavior:'smooth'
        })
    }
    return (
        <div className='  '>
            <div className=" border-b border-[#232A38] lg:px-16 md:px-8 px-4 py-5">
                <h1 className=" font-bold lg:text-lg md:text-md text-sm">OUR PARTNERS</h1>
                <div className=" flex items-center flex-wrap justify-center gap-15 mt-3">
                    <img src={EievVillage} alt="" className=' w-25' />
                    <img src={DotCom} alt="" className=' w-25' />
                    <img src={EievMedia} alt="" className=' w-25' />
                    <img src={Alfares} alt="" className=' w-25' />
                </div>
            </div>
            <div className=" border-b border-[#232A38] lg:px-16  md:px-8 px-4 bg-[#0d1522] py-4 grid place-items-center lg:grid-cols-6 md:grid-cols-4 sm:grid-cols-3 grid-cols-2 gap-4">
                <img src={PresidentCup} alt="" className=' w-20' />
                <img src={AbuDhabiFestival} alt="" className=' w-20' />
                <img src={Ladies} alt="" className=' w-20' />
                <img src={Mbm} alt="" className=' w-20' />
                <img src={Zayed} alt="" className=' w-15' />
                <img src={Fatma} alt="" className=' w-20' />
                <img src={Emirate} alt="" className=' w-20' />
                <img src={Eid} alt="" className=' w-20' />
                <img src={AlWathba} alt="" className=' w-20' />
                <img src={Yas} alt="" className=' w-20' />
                <img src={Buzzen} alt="" className=' w-20' />
                <img src={Partner} alt="" className=' w-20' />
            </div>
            <div className="lg:px-16 md:px-8 px-4 py-5 grid lg:grid-cols-5 md:grid-cols-3 sm:grid-cols-2 grid-cols-1 gap-4">
                <div className="">
                    <img src={Logo} alt="" className=' w-24' />
                    <p className=' text-gray-400 text-[12px] mt-3 leading-3'>
                        The digital home of equestrian sports - live racing results and storytelling from the Emirates and beyond.
                    </p>
                </div>
                <div className="">
                    <h1 className=" text-[13px] font-bold">SPORTS</h1>
                    <div className=" mt-2 flex flex-col">
                        <Link to='/endurance' onClick={scrollToTop} className=' text-[13px] text-gray-400 hover:text-white'>Endurance</Link>
                        <Link to='/jumping' onClick={scrollToTop} className=' text-[13px] text-gray-400 hover:text-white'>Jumping</Link>
                        <Link to='/flat-racing' onClick={scrollToTop} className=' text-[13px] text-gray-400 hover:text-white'>Flat Racing</Link>
                    </div>
                </div>
                <div className="">
                    <h1 className=" text-[13px] font-bold">WATCH</h1>
                    <div className=" mt-2 flex flex-col">
                        <Link to='/eiev-tv' onClick={scrollToTop} className=' text-[13px] text-gray-400 hover:text-white'>EIEV TV</Link>
                        <Link to='/' onClick={scrollToTop} className=' text-[13px] text-gray-400 hover:text-white'>Riders Clips</Link>
                        <Link to='/equin-c' onClick={scrollToTop} className=' text-[13px] text-gray-400 hover:text-white'>EQUIN.C</Link>
                    </div>
                </div>
                <div className="">
                    <h1 className=" text-[13px] font-bold">EIEV</h1>
                    <div className=" mt-2 flex flex-col">
                        <Link to='/contact' onClick={scrollToTop} className=' text-[13px] text-gray-400 hover:text-white'>Contact</Link>
                        <Link to='/' onClick={scrollToTop} className=' text-[13px] text-gray-400 hover:text-white'>About EIEV</Link>
                        <Link to='/' onClick={scrollToTop} className=' text-[13px] text-gray-400 hover:text-white'>Media Accreditation</Link>
                    </div>
                </div>
                <div className="">
                    <h1 className=" text-[13px] font-bold">RACE ALERTS</h1>
                    <p className=' text-gray-400 text-[13px] mt-3 leading-3'>
                        Start lists, live links and results, the morning of every ride.
                    </p>
                    <div className="">
                        <h1 className=" text-[13px] text-gray-400 font-bold">Email Address</h1>
                        <div className=" flex items-center gap-2">
                            <input type="email" placeholder='you@example.com' className=' border border-gray-700 rounded text-[13px] px-2' />
                            <button type='button' className=' bg-[#047aba] text-[13px] font-bold px-3 rounded'>Join</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
