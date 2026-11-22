<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Video;
use App\Models\VideoStat;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VideoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create());
    }

    public function test_guests_cannot_see_videos()
    {
        auth()->logout();

        $this->get(route('videos.index'))->assertRedirect(route('login'));
    }

    public function test_video_can_be_created()
    {
        $response = $this->post(route('videos.store'), [
            'title' => 'Video pertama',
            'platform' => 'tiktok',
            'url' => 'https://www.tiktok.com/@me/video/123',
            'published_at' => now()->toDateString(),
        ]);

        $video = Video::sole();
        $response->assertRedirect(route('videos.show', $video));
        $this->assertSame('Video pertama', $video->title);
    }

    public function test_video_validation()
    {
        $this->post(route('videos.store'), [
            'title' => '',
            'platform' => 'facebook',
            'url' => 'bukan-url',
        ])->assertSessionHasErrors(['title', 'platform', 'url']);
    }

    public function test_index_filters_by_platform_and_search()
    {
        Video::factory()->create(['platform' => 'youtube', 'title' => 'Tutorial masak']);
        Video::factory()->create(['platform' => 'tiktok', 'title' => 'Tutorial joget']);

        $this->get(route('videos.index', ['platform' => 'youtube', 'search' => 'Tutorial', 'sort' => 'views']))
            ->assertInertia(fn (Assert $page) => $page
                ->component('videos/index')
                ->has('videos.data', 1)
                ->where('videos.data.0.title', 'Tutorial masak'));
    }

    public function test_stat_on_same_day_overwrites()
    {
        $video = Video::factory()->create();
        $date = now()->toDateString();

        $this->post(route('videos.stats.store', $video), ['recorded_on' => $date, 'views' => 100])->assertSessionHasNoErrors();
        $this->post(route('videos.stats.store', $video), ['recorded_on' => $date, 'views' => 250, 'likes' => 10])->assertSessionHasNoErrors();

        $stat = $video->stats()->sole();
        $this->assertSame(250, $stat->views);
        $this->assertSame(10, $stat->likes);
        $this->assertSame(0, $stat->comments);
    }

    public function test_show_page_includes_history_with_deltas()
    {
        $video = Video::factory()->create();
        VideoStat::factory()->for($video)->create(['recorded_on' => now()->subDays(2)->toDateString(), 'views' => 100]);
        VideoStat::factory()->for($video)->create(['recorded_on' => now()->toDateString(), 'views' => 175]);

        $this->get(route('videos.show', $video))
            ->assertInertia(fn (Assert $page) => $page
                ->component('videos/show')
                ->has('history', 2)
                ->where('history.1.views_delta', 75)
                ->where('video.latest.views', 175));
    }

    public function test_stat_of_another_video_cannot_be_deleted()
    {
        $video = Video::factory()->create();
        $other = VideoStat::factory()->create();

        $this->delete(route('videos.stats.destroy', [$video, $other]))->assertNotFound();
        $this->assertModelExists($other);
    }

    public function test_deleting_video_removes_its_stats()
    {
        $stat = VideoStat::factory()->create();

        $this->delete(route('videos.destroy', $stat->video_id))->assertRedirect(route('videos.index'));

        $this->assertModelMissing($stat);
    }
}
