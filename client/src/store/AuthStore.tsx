import api from "@/lib/api"
import { create } from "zustand"


type User = {
    id: string
    name: string
    email: string
    role: 'superadmin' | 'client'
}

type AuthState = {
    user : User | null
    isAuthenticated: boolean
    isInitialized: boolean
    isLoading: boolean
    login : (user:User) => void
    logout : () => void
    fetchUser : () => Promise<void>
}

const useAuthStore = create<AuthState>((set)=>({
    user : null,
    isAuthenticated : false,
    isInitialized: false,
    isLoading : true,
    login : (user:User) => set({user, isAuthenticated : true, isLoading : false,isInitialized: true,}),
    logout : () => set({user : null, isAuthenticated : false, isLoading : false,isInitialized: true,}),
    fetchUser : async() =>{
        set({isLoading : true})
        try {
            const res = await api.get('/login-user')
            if(res.status === 200){
                set({user : res.data, isAuthenticated : true})
            }
        } catch (error) {
            console.log('fetch user error',error)
            set({user : null, isAuthenticated : false})
        } finally{
            set({isLoading : false,isInitialized: true})
        }
    } 
}))

export default useAuthStore