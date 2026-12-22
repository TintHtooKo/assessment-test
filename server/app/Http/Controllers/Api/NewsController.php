<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\News;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class NewsController extends Controller
{
    public function index(){
        $news = News::query()
                    ->where('status','published')
                    ->latest()->paginate(10);
        return response()->json($news,200);
    }

    public function allNews(){
        $news = News::query()->latest()->paginate(10);
        return response()->json($news,200);
    }

    public function store(Request $request){
        $this->newsValidate($request);
        $data = $this->newsData($request);
        $imgPath = null;
        if($request->hasFile('image')){
            $imgPath = $request->file('image')->store('news','public');
        }
        $data['image'] = $imgPath;
        $data['user_id'] = Auth::id();
        $news = News::create($data);
        return response()->json($news,201);
    }

    public function update(Request $request,int $id){
        $this->newsValidate($request,$id);
        $new = News::findOrFail($id); 
        $oldImg = $new->image;
        $newImg = null;
        if($request->hasFile('image')) {
            $newImg = $request->file('image')->store('news', 'public');
        }
        try {
            $data = $this->newsData($request);
            $data['image'] = $newImg ?? $oldImg;
            if($oldImg && $newImg){
                Storage::disk('public')->delete($oldImg);
            }
            $new->update($data);
            return response()->json(['msg'=>'News update success'],200);
        } catch (\Throwable $e) {
            if ($newImg) {
                Storage::disk('public')->delete($newImg);
            }
            throw $e;
        }
    }

    public function destroy(int $id){
        $news = News::findOrFail($id);
        $img = $news->image;
        $news->delete();
        if($img){
            Storage::disk('public')->delete($img);
        }
        return response()->json(['msg'=>'news delete success'],200);
    }

    private function newsValidate(Request $request, $id=null){
        return $request->validate([
            'title' => ['required','string','max:255',Rule::unique('news', 'title')->ignore($id),],
            'desc' => ['required', 'string'],
            'image' => [$id ? 'nullable' : 'required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'status' => ['sometimes', 'in:draft,published'],
        ],[
            'title.required' => 'News title is required',
            'title.unique' => 'News title is already used',
            'desc.required' => 'New Description is required',
            'image.required' => 'News image is required',
            'image.image' => 'Please upload a valid image',
        ]);
    }

    private function newsData(Request $request){
        return [
            'title' => $request->title,
            'desc' => $request->desc,
            'slug' => Str::slug($request->title),
            'status' => $request->status,
            'image' => $request->image
        ];
    }


}
