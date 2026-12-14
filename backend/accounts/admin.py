from django.contrib import admin

from django.contrib.auth.admin import UserAdmin

from .models import User , Address

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets +(
        ('اطلاعات فروشگاه',{
            'fields':('role','phone'),
        }),
    )
    add_fieldsets = UserAdmin.add_fieldsets +(
        ('اطلاعات فروشگاه',{
            'fields':('role','phone'),
        }),
    )

@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'user',
        'province',
        'city',
        'postal_code',
        'phone',
    )
    search_fields = (
        'user__username',
        'city',
        'postal_code',
        'phone',
    )
    list_filter = (
        'province',
        'city',
    )
