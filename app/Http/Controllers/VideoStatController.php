<?php

namespace App\Http\Controllers;

use App\Http\Requests\VideoStatRequest;
use App\Models\Video;
use App\Models\VideoStat;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class VideoStatController extends Controller
{
    /**
     * Record a snapshot. A second entry for the same day overwrites the first.
     */
    public function store(VideoStatRequest $request, Video $video): RedirectResponse
    {
        $data = $request->stats();

        $stat = $video->stats()->whereDate('recorded_on', $data['recorded_on'])->first()
            ?? $video->stats()->make();

        $stat->fill($data)->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Statistik tersimpan.']);

        return back();
    }

    public function destroy(Video $video, VideoStat $stat): RedirectResponse
    {
        abort_unless($stat->video_id === $video->id, 404);

        $stat->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Catatan statistik dihapus.']);

        return back();
    }
}
