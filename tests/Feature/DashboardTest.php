<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Video;
use App\Models\VideoStat;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_visit_the_dashboard()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertOk();
    }

    public function test_dashboard_aggregates_latest_snapshots()
    {
        $this->actingAs(User::factory()->create());

        $yt = Video::factory()->create(['platform' => 'youtube']);
        $tt = Video::factory()->create(['platform' => 'tiktok']);

        VideoStat::factory()->for($yt)->create(['recorded_on' => now()->subDays(40)->toDateString(), 'views' => 1000, 'likes' => 0, 'comments' => 0, 'shares' => 0, 'saves' => 0]);
        VideoStat::factory()->for($yt)->create(['recorded_on' => now()->subDays(3)->toDateString(), 'views' => 1500, 'likes' => 100, 'comments' => 0, 'shares' => 0, 'saves' => 0]);
        VideoStat::factory()->for($tt)->create(['recorded_on' => now()->subDays(1)->toDateString(), 'views' => 900, 'likes' => 50, 'comments' => 0, 'shares' => 0, 'saves' => 0]);

        $this->get(route('dashboard', ['range' => 30]))
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('totals.videos', 2)
                ->where('totals.views', 2400)
                ->where('totals.views_gained', 1400)
                ->where('totals.engagement_rate', 6.25)
                ->has('trend', 30)
                ->where('trend.29.total', 2400)
                ->where('trend.0.total', 1000)
                ->where('top_growers.0.id', $tt->id)
                ->where('top_videos.0.id', $yt->id));
    }

    public function test_invalid_range_is_rejected()
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('dashboard', ['range' => 12]))->assertSessionHasErrors('range');
    }
}
