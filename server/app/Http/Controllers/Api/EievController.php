<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Eievs;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;

class EievController extends Controller
{
    public function index(){
        $eiev = Eievs::query()
                    ->where('status','published')
                    ->latest()
                    ->paginate(10);
        return response()->json($eiev,200);
    }

    public function allEiev(){
        $eiev = Eievs::query()->latest()->paginate(10);
        return response()->json($eiev,200);
    }

    public function store(Request $request){
        $this->eievValidate($request);
        $data = $this->eievData($request);
        if($request->hasFile('video')){
            $data['video'] = $request->file('video')->store('eiev/videos','public');
        }
        if($request->hasFile('thumbnail')){
            $data['thumbnail'] = $request->file('thumbnail')->store('eiev/thumbnails','public');
        }

        $data['user_id'] = Auth::id();

        $eiev = Eievs::create($data);
        return response()->json($eiev,201);
    }

    public function update(Request $request,int $id){
        $this->eievValidate($request,$id);
        $eiev = Eievs::findOrFail($id);

        $oldVideo = $eiev->video;
        $oldThumb = $eiev->thumbnail;

        $newVideo = null;
        $newThumb = null;

        if ($request->hasFile('video')) {
            $newVideo = $request->file('video')->store('eiev/videos', 'public');
        }
        if ($request->hasFile('thumbnail')) {
            $newThumb = $request->file('thumbnail')->store('eiev/thumbnails', 'public');
        }

        try {
            $data = $this->eievData($request, $eiev);

            if ($data['source_type'] === 'upload') {
                $data['video'] = $newVideo ?? $oldVideo;
            }

            $data['thumbnail'] = $newThumb ?? $data['thumbnail'] ?? $oldThumb;

            $eiev->update($data);

            if ($newVideo && $oldVideo && !Str::startsWith($oldVideo, ['http://', 'https://'])) {
                Storage::disk('public')->delete($oldVideo);
            }
            if ($newThumb && $oldThumb && !Str::startsWith($oldThumb, ['http://', 'https://'])) {
                Storage::disk('public')->delete($oldThumb);
            }
            return response()->json(['msg' => 'Video update success'], 200);
        } catch (\Throwable $e) {
            if ($newVideo) {
                Storage::disk('public')->delete($newVideo);
            }
            if ($newThumb) {
                Storage::disk('public')->delete($newThumb);
            }
            throw $e;
        }
    }

    public function destroy(int $id){
        $eiev = Eievs::findOrFail($id);
        $video = $eiev->video;
        $thumb = $eiev->thumbnail;
        $sourceType = $eiev->source_type;

        $eiev->delete();

        if ($sourceType === 'upload' && $video && !Str::startsWith($video, ['http://', 'https://'])) {
            Storage::disk('public')->delete($video);
        }
        if ($thumb && !Str::startsWith($thumb, ['http://', 'https://'])) {
            Storage::disk('public')->delete($thumb);
        }

        return response()->json(['msg' => 'Video delete success'], 200);
    }

    private function eievValidate(Request $request, ?int $id = null){
        $sourceType = $request->input('source_type', 'upload');
        $isUpdate = $id !== null;

        $rules = [
            'title' => [
                'required',
                'string',
                'max:255',
                Rule::unique('eievs', 'title')->ignore($id),
            ],
            'source_type' => ['required', 'in:upload,youtube,url'],
            'duration' => ['nullable', 'string', 'max:20'],
            'status' => ['sometimes', 'in:draft,published'],
            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'thumbnail_url' => ['nullable', 'url', 'max:2048'],
        ];

        if ($sourceType === 'upload') {
            $rules['video'] = [
                $isUpdate ? 'nullable' : 'required',
                'file',
                'mimetypes:video/mp4,video/webm,video/quicktime',
                'max:512000',
            ];
        } else {
            $rules['video'] = ['required', 'url', 'max:2048'];
        }

        return $request->validate($rules, [
            'title.required' => 'Video title is required',
            'title.unique' => 'Video title is already used',
            'source_type.required' => 'Video source type is required',
            'video.required' => 'Video file or URL is required',
            'video.url' => 'Please enter a valid video URL',
            'thumbnail.image' => 'Please upload a valid thumbnail image',
        ]);
    }

    private function eievData(Request $request, ?Eievs $existing = null) {
        $sourceType = $request->input('source_type', $existing?->source_type ?? 'upload');

        $videoValue = $sourceType === 'upload'
            ? ($existing?->video ?? '')
            : trim((string) $request->input('video', ''));

        $thumbnailValue = $request->filled('thumbnail_url')
            ? trim((string) $request->input('thumbnail_url'))
            : ($existing?->thumbnail ?? '');

        return [
            'title' => $request->title,
            'slug' => Str::slug($request->title),
            'source_type' => $sourceType,
            'video' => $videoValue,
            'thumbnail' => $thumbnailValue,
            'duration' => $request->input('duration', $existing?->duration),
            'status' => $request->input('status', $existing?->status ?? 'published'),
        ];
    }
}
