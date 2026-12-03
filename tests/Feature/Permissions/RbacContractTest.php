<?php

namespace Tests\Feature\Permissions;

use App\Features\Permissions\Models\RolePermission;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RbacContractTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_can_access_all_filament_resources_and_custom_pages(): void
    {
        $superadmin = User::factory()->create(['role' => 'superadmin', 'is_active' => true]);
        $this->actingAs($superadmin);

        $this->followingRedirects()->get(route('filament.admin.home'))->assertOk();

        $routes = [
            'filament.admin.resources.assessments.index',
            'filament.admin.resources.candidates.index',
            'filament.admin.resources.class-groups.index',
            'filament.admin.resources.evaluations.index',
            'filament.admin.resources.grades.index',
            'filament.admin.resources.meetings.index',
            'filament.admin.resources.payments.index',
            'filament.admin.resources.posts.index',
            'filament.admin.resources.raport.index',
            'filament.admin.resources.role-permissions.index',
            'filament.admin.resources.semesters.index',
            'filament.admin.resources.site-settings.index',
            'filament.admin.resources.site-settings.manage-spmb',
            'filament.admin.resources.site-settings.manage-teacher-attendance',
            'filament.admin.resources.teacher-attendances.index',
            'filament.admin.resources.users.index',
        ];

        foreach ($routes as $routeName) {
            $this->get(route($routeName))->assertOk();
        }
    }

    public function test_guru_without_teacher_attendance_permission_is_redirected_from_teacher_attendances(): void
    {
        $guru = User::factory()->create(['role' => 'guru', 'is_active' => true]);
        RolePermission::create(['role' => 'guru', 'permission' => 'dashboard.view', 'is_allowed' => true]);

        $this->actingAs($guru);

        $this->get(route('filament.admin.resources.teacher-attendances.index'))
            ->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_guru_with_only_settings_view_cannot_access_custom_settings_pages(): void
    {
        $guru = User::factory()->create(['role' => 'guru', 'is_active' => true]);
        RolePermission::create(['role' => 'guru', 'permission' => 'dashboard.view', 'is_allowed' => true]);
        RolePermission::create(['role' => 'guru', 'permission' => 'settings.view', 'is_allowed' => true]);

        $this->actingAs($guru);

        $this->get(route('filament.admin.resources.site-settings.index'))->assertOk();
        $this->get(route('filament.admin.resources.site-settings.manage-spmb'))
            ->assertRedirect(route('dashboard', absolute: false));
        $this->get(route('filament.admin.resources.site-settings.manage-teacher-attendance'))
            ->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_student_is_always_redirected_from_admin_panel_to_dashboard(): void
    {
        $student = User::factory()->create(['role' => 'student', 'is_active' => true]);
        $this->actingAs($student);

        $this->get(route('filament.admin.home'))
            ->assertRedirect(route('dashboard', absolute: false));
        $this->get(route('filament.admin.resources.role-permissions.index'))
            ->assertRedirect(route('dashboard', absolute: false));
    }
}
