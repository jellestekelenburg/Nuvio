<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;
use PragmaRX\Google2FA\Google2FA;
use Tests\TestCase;

class TwoFactorChallengeTest extends TestCase
{
    use RefreshDatabase;

    public function test_two_factor_challenge_redirects_to_login_when_not_authenticated(): void
    {
        if (! Features::canManageTwoFactorAuthentication()) {
            $this->markTestSkipped('Two-factor authentication is not enabled.');
        }

        $response = $this->get(route('two-factor.login'));

        $response->assertRedirect(route('login'));
    }

    public function test_recovery_code_completes_the_sign_in_challenge_and_is_replaced(): void
    {
        $user = User::factory()->withTwoFactor()->create();

        $this->post(route('login.store'), [
            'email' => $user->email,
            'password' => 'password',
        ])->assertRedirect(route('two-factor.login'));

        $this->assertGuest();

        $this->get(route('two-factor.login'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('auth/TwoFactorChallenge'));

        $this->post(route('two-factor.login.store'), [
            'recovery_code' => 'invalid-code',
        ])->assertSessionHasErrors('recovery_code');

        $this->assertGuest();

        $this->post(route('two-factor.login.store'), [
            'recovery_code' => 'recovery-code-1',
        ])->assertRedirect();

        $this->assertAuthenticatedAs($user);
        $this->assertNotContains('recovery-code-1', $user->fresh()->recoveryCodes());
    }

    public function test_setup_requires_confirmation_and_preserves_recovery_code_management(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->withSession(['auth.password_confirmed_at' => time()]);

        $this->get(route('two-factor.show'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/TwoFactor')
                ->where('twoFactorEnabled', false)
                ->where('requiresConfirmation', true));

        $this->from(route('two-factor.show'))
            ->post(route('two-factor.enable'))
            ->assertRedirect();

        $secret = decrypt($user->fresh()->two_factor_secret);

        $this->getJson(route('two-factor.qr-code'))
            ->assertOk()
            ->assertJsonStructure(['svg', 'url']);
        $this->getJson(route('two-factor.secret-key'))
            ->assertOk()
            ->assertJsonPath('secretKey', $secret);

        $this->post(route('two-factor.confirm'), ['code' => ''])
            ->assertSessionHasErrors('code', null, 'confirmTwoFactorAuthentication');
        $this->assertNull($user->fresh()->two_factor_confirmed_at);

        $this->from(route('two-factor.show'))
            ->post(route('two-factor.confirm'), [
                'code' => (new Google2FA)->getCurrentOtp($secret),
            ])->assertRedirect();

        $this->assertNotNull($user->fresh()->two_factor_confirmed_at);

        $this->get(route('two-factor.show'))
            ->assertInertia(fn (Assert $page) => $page->where('twoFactorEnabled', true));

        $codes = $user->fresh()->recoveryCodes();
        $this->getJson(route('two-factor.recovery-codes'))->assertOk()->assertExactJson($codes);

        $this->post(route('two-factor.regenerate-recovery-codes'))->assertRedirect();
        $this->assertEmpty(array_intersect($codes, $user->fresh()->recoveryCodes()));

        $this->delete(route('two-factor.disable'))->assertRedirect();
        $this->assertFalse($user->fresh()->hasEnabledTwoFactorAuthentication());
    }
}
