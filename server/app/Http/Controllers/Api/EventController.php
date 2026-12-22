<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Country;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class EventController extends Controller
{
    public function country(){
        $country = Country::query()->select('id','iso2','iso3','name')->orderBy('name')->get();
        return response()->json($country,200);
    }
    public function index(Request $request){
        $season = $request->input('season', 'ALL');
        $sport = $request->string('sport')->toString();
        $tab = $request->string('tab')->toString();
        $countryId = $request->input('country_id');

        $baseQuery = Event::query()
            ->where('publish_status', 'published')
            ->when($season !== 'ALL', fn ($q) => $q->where('season', $season))
            ->when($sport && $sport !== 'ALL', fn ($q) => $q->where('sport', $sport))
            ->when($countryId && $countryId !== 'ALL', fn ($q) => $q->where('country_id', $countryId));

        $counts = [
            'UPCOMING' => (clone $baseQuery)->where('tab', 'UPCOMING')->count(),
            'PASSED' => (clone $baseQuery)->where('tab', 'PASSED')->count(),
            'RIDERS CLIPS' => (clone $baseQuery)->where('tab', 'RIDERS CLIPS')->count(),
        ];

        $events = (clone $baseQuery)
            ->with('country:id,iso2,iso3,name')
            ->when($tab && $tab !== 'ALL', fn ($q) => $q->where('tab', $tab))
            ->orderByRaw("CASE WHEN status = 'NEXT RACE' THEN 0 ELSE 1 END")
            ->orderBy('start_date')
            ->orderBy('id')
            ->paginate(10);

        return response()->json([
            'counts' => $counts,
            'current_page' => $events->currentPage(),
            'data' => $events->items(),
            'last_page' => $events->lastPage(),
            'total' => $events->total(),
        ],200);
    }

    public function allEvent(Request $request){
        $events = Event::query()
            ->with('country:id,iso2,iso3,name')
            ->when($request->filled('sport') && $request->sport !== 'ALL', fn ($q) => $q->where('sport', $request->sport))
            ->when($request->filled('tab') && $request->tab !== 'ALL', fn ($q) => $q->where('tab', $request->tab))
            ->when($request->filled('publish_status') && $request->publish_status !== 'ALL', fn ($q) => $q->where('publish_status', $request->publish_status))
            ->when($request->filled('country_id') && $request->country_id !== 'ALL', fn ($q) => $q->where('country_id', $request->country_id))
            ->when($request->filled('search'), function ($q) use ($request) {
                $term = trim($request->search);
                $q->where(function ($sub) use ($term) {
                    $sub->where('round', 'like', "%{$term}%")
                        ->orWhere('race', 'like', "%{$term}%")
                        ->orWhere('category', 'like', "%{$term}%");
                });
            })
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->paginate(10);

        return response()->json($events,200);
    }

    public function store(Request $request){
        $validated = $this->eventValidate($request);
        $payload = $this->eventData(
            $validated,
            $request->user()->id
        );

        $event = Event::create($payload);
        $event->load('country:id,iso2,iso3,name');

        return response()->json($event, 201);
    }

    public function update(Request $request, int $id){
        $event = Event::findOrFail($id);
        $validated = $this->eventValidate($request, $event->id);
        $payload = $this->eventData(
            $validated,
            $event->user_id ?? $request->user()->id,
            $event
        );

        $event->update($payload);
        $event->load('country:id,iso2,iso3,name');

        return response()->json($event,200);
    }

    public function destroy(int $id){
        $event = Event::findOrFail($id);
        $event->delete();
        return response()->json(['message' => 'Event deleted successfully.'],200);
    }

    private function eventValidate(Request $request, ?int $ignoreId = null){
        $roundRule = Rule::unique('events', 'round');
        if ($ignoreId !== null) {
            $roundRule = $roundRule->ignore($ignoreId);
        }

        return $request->validate([
            'country_id' => ['nullable', 'integer', 'exists:countries,id'],
            'round' => ['required', 'string', 'max:32', $roundRule],
            'race' => ['required', 'string', 'max:255'],
            'sport' => ['required', Rule::in(['ENDURANCE', 'JUMPING', 'FLAT RACING', 'CAMEL RACING'])],
            'tab' => ['required', Rule::in(['UPCOMING', 'PASSED', 'RIDERS CLIPS'])],
            'start_date' => ['required', 'date','after_or_equal:start_date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'category' => ['required', 'string', 'max:255'],
            'status' => ['required', Rule::in(['NEXT RACE', 'UPCOMING', 'COMPLETED'])],
            'season' => ['nullable', 'string', 'max:32'],
            'publish_status' => ['required', Rule::in(['draft', 'published'])],
        ]);
    }

    private function eventData(array $validated, int $userId, ?Event $existing = null){
        $slugSource = $validated['round'] . '-' . $validated['race'];
        $slug = $existing?->slug;

        if (
            !$existing
            || $existing->round !== $validated['round']
            || $existing->race !== $validated['race']
        ) {
            $slug = $this->generateUniqueSlug($slugSource, $existing?->id);
        }

        return [
            'user_id' => $userId,
            'country_id' => $validated['country_id'] ?? null,
            'round' => $validated['round'],
            'race' => $validated['race'],
            'slug' => $slug,
            'sport' => $validated['sport'],
            'tab' => $validated['tab'],
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
            'category' => $validated['category'],
            'status' => $validated['status'],
            'season' => $validated['season'] ?? $existing?->season ?? '2026/27',
            'publish_status' => $validated['publish_status'],
        ];
    }

    private function generateUniqueSlug(string $source, ?int $ignoreId = null){
        $base = Str::slug($source) ?: 'event';
        $slug = $base;
        $counter = 2;

        while (
            Event::query()
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->where('slug', $slug)
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }


}
