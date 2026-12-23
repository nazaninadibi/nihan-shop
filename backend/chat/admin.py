
from django.contrib import admin

from .models import Conversation, Message, MessageRead


class MessageInline(admin.TabularInline):
    model = Message
    extra = 0
    readonly_fields = ('sender', 'content', 'created_at')
    can_delete = False


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'conversation_type',
        'title',
        'created_by',
        'created_at',
        'updated_at',
    )
    list_filter = ('conversation_type', 'created_at')
    search_fields = ('title', 'participants__username')
    filter_horizontal = ('participants',)
    readonly_fields = ('created_at', 'updated_at')
    inlines = [MessageInline]


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'conversation', 'sender', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('content', 'sender__username')
    readonly_fields = ('created_at',)


@admin.register(MessageRead)
class MessageReadAdmin(admin.ModelAdmin):
    list_display = ('message', 'user', 'read_at')
    list_filter = ('read_at',)
    search_fields = ('user__username',)
    readonly_fields = ('read_at',)
