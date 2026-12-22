import App, { GuestRoute, ProtectedRoute, PublicRoute } from '@/App'
import { lazy, Suspense, type JSX } from 'react'
import {createBrowserRouter, RouterProvider} from "react-router-dom"

const PageLoader = ()=>(
    <div className=" w-full min-h-screen flex items-center justify-center">
        <div className="animate-spin inline-block w-5 h-5 border-[3px] border-current border-t-transparent text-white-600 rounded-full"></div>
    </div>
)

const withSuspense = (el:JSX.Element) => {
    return (
        <Suspense fallback={<PageLoader />}>{el}</Suspense>
    )
}

const Home = lazy(()=>import("@/pages/Home"))
const Endurance = lazy(()=>import("@/pages/Endurance"))
const CamelRacing = lazy(()=>import("@/pages/CamelRacing"))
const Contact = lazy(()=>import("@/pages/Contact"))
const EievTv = lazy(()=>import("@/pages/EievTv"))
const Equinc = lazy(()=>import("@/pages/Equinc"))
const EquinFc = lazy(()=>import("@/pages/EquinFc"))
const FlatRacing = lazy(()=>import("@/pages/FlatRacing"))
const Jumping = lazy(()=>import("@/pages/Jumping"))
const News = lazy(()=>import("@/pages/News"))
const Login = lazy(()=>import("@/pages/Login"))
const NotFound = lazy(()=>import("@/pages/NotFound"))

const AdminDashboard = lazy(()=>import("@/adminPage/AdminDashboard"))
const AdminNews = lazy(()=>import("@/adminPage/AdminNews"))
const AdminTv = lazy(()=>import("@/adminPage/AdminTv"))
const AdminEvent = lazy(()=>import("@/adminPage/AdminEvent"))

export default function Route() {
    const router = createBrowserRouter([
    {
        element:<App/>,
        children:[
            {
            path: "/",
            children: [
                {
                element: <PublicRoute />,
                children: [
                    { index: true, element: withSuspense(<Home />) },
                    { path: "endurance", element: withSuspense(<Endurance />) },
                    { path: "jumping", element: withSuspense(<Jumping />) },
                    { path: "flat-racing", element: withSuspense(<FlatRacing />) },
                    { path: "camel-racing", element: withSuspense(<CamelRacing />) },
                    { path: "equinfc", element: withSuspense(<EquinFc />) },
                    { path: "equin-c", element: withSuspense(<Equinc />) },
                    { path: "eiev-tv", element: withSuspense(<EievTv />) },
                    { path: "news", element: withSuspense(<News />) },
                    { path: "contact", element: withSuspense(<Contact />) },
                    { path: "*", element: withSuspense(<NotFound />) },
                ],
                },

                {
                element: <GuestRoute />,
                children: [
                    {
                    path: "admin-login",
                    element: withSuspense(<Login />),
                    },
                ],
                },

                {
                element: <ProtectedRoute />,
                children: [
                    { path: "admin/dashboard",element: withSuspense(<AdminDashboard />)},
                    { path: "admin/news", element : withSuspense(<AdminNews/>)},
                    { path: "admin/tv", element : withSuspense(<AdminTv/>)},
                    { path: "admin/events", element : withSuspense(<AdminEvent/>)},
                ],
                },
            ],
            },
        ]
    }
    ])
    return (
        <RouterProvider router={router} />
    )
}
