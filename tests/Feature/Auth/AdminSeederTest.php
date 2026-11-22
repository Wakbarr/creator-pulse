<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeded_admin_can_log_in_with_admin_admin()
    {
        $this->seed();

        $this->post(route('login.store'), [
            'username' => 'admin',
            'password' => 'admin',
        ])->assertRedirect(route('dashboard', absolute: false));

        $this->assertAuthenticated();
    }
}
