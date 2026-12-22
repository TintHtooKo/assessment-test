<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function adminLogin(Request $request){
            $credential = $request->validate([
                'email' => 'required|email',
                'password' => 'required',
            ]);
            if(!Auth::attempt($credential)){
                return response()->json(['message'=>'Invalid Credentials'], 401);
            }
            $user = Auth::user();
            if($user->role !== 'superadmin'){
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return response()->json([
                    'message' => 'Permission denied. You do not have access to this portal.'
                ], 403);
            }
            $request->session()->regenerate();
            return response()->json(["user"=>$user],200);
        }

        public function logout(Request $request){
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
            return response()->json(['msg'=>'Logout Successfully'], 200);
        }

}
