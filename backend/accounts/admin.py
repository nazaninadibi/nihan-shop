
from django.contrib import admin
from django.contrib.auth.admin import GroupAdmin, UserAdmin
from django.contrib.auth.models import Group

from .models import Address, User


def is_super_admin(user):
    return (
        user.is_authenticated
        and (
            user.is_superuser
            or user.role == User.Role.SUPER_ADMIN
        )
    )


# محدودکردن مدیریت گروه‌ها و مجوزهای کارکنان
if admin.site.is_registered(Group):
    admin.site.unregister(Group)


@admin.register(Group)
class CustomGroupAdmin(GroupAdmin):

    def has_module_permission(self, request):
        return is_super_admin(request.user)

    def has_view_permission(self, request, obj=None):
        return is_super_admin(request.user)

    def has_add_permission(self, request):
        return is_super_admin(request.user)

    def has_change_permission(self, request, obj=None):
        return is_super_admin(request.user)

    def has_delete_permission(self, request, obj=None):
        return is_super_admin(request.user)


# مدیریت کاربران
@admin.register(User)
class CustomUserAdmin(UserAdmin):

    list_display = (
        "username",
        "phone",
        "email",
        "role",
        "is_staff",
        "is_active",
    )

    list_filter = (
        "role",
        "is_staff",
        "is_active",
    )

    search_fields = (
        "username",
        "phone",
        "email",
        "first_name",
        "last_name",
    )

    fieldsets = UserAdmin.fieldsets + (
        (
            "اطلاعات فروشگاه",
            {
                "fields": ("role", "phone"),
            },
        ),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        (
            "اطلاعات فروشگاه",
            {
                "fields": ("role", "phone"),
            },
        ),
    )

    def has_module_permission(self, request):
        return is_super_admin(request.user)

    def has_view_permission(self, request, obj=None):
        return is_super_admin(request.user)

    def has_add_permission(self, request):
        return is_super_admin(request.user)

    def has_change_permission(self, request, obj=None):
        return is_super_admin(request.user)

    def has_delete_permission(self, request, obj=None):
        return is_super_admin(request.user)


# مدیریت نشانی مشتریان
@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "user",
        "province",
        "city",
        "postal_code",
        "phone",
    )

    search_fields = (
        "user__username",
        "city",
        "postal_code",
        "phone",
    )

    list_filter = (
        "province",
        "city",
    )

    def has_module_permission(self, request):
        return is_super_admin(request.user)

    def has_view_permission(self, request, obj=None):
        return is_super_admin(request.user)

    def has_add_permission(self, request):
        return is_super_admin(request.user)

    def has_change_permission(self, request, obj=None):
        return is_super_admin(request.user)

    def has_delete_permission(self, request, obj=None):
        return is_super_admin(request.user)
