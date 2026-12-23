
from django.conf import settings
from django.db import models


class Conversation(models.Model):
    class ConversationType(models.TextChoices):
        PRIVATE = 'private', 'خصوصی'
        GROUP = 'group', 'گروهی'

    conversation_type = models.CharField(
        max_length=10,
        choices=ConversationType.choices,
        default=ConversationType.PRIVATE,
        verbose_name='نوع گفتگو'
    )
    title = models.CharField(
        max_length=150,
        blank=True,
        verbose_name='عنوان گفتگو'
    )
    participants = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name='chat_conversations',
        verbose_name='اعضای گفتگو'
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_chat_conversations',
        verbose_name='ایجادکننده'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='تاریخ ایجاد'
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='آخرین بروزرسانی'
    )

    class Meta:
        ordering = ['-updated_at']
        verbose_name = 'گفتگو'
        verbose_name_plural = 'گفتگوها'

    def __str__(self):
        return self.title or f'گفتگوی {self.pk}'


class Message(models.Model):
    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name='messages',
        verbose_name='گفتگو'
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_chat_messages',
        verbose_name='فرستنده'
    )
    content = models.TextField(verbose_name='متن پیام')
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='تاریخ ارسال'
    )

    class Meta:
        ordering = ['created_at']
        verbose_name = 'پیام'
        verbose_name_plural = 'پیام‌ها'

    def __str__(self):
        return f'پیام {self.pk}'


class MessageRead(models.Model):
    message = models.ForeignKey(
        Message,
        on_delete=models.CASCADE,
        related_name='read_receipts',
        verbose_name='پیام'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='chat_message_reads',
        verbose_name='کاربر'
    )
    read_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='زمان خواندن'
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['message', 'user'],
                name='unique_message_read_per_user'
            )
        ]
        verbose_name = 'وضعیت خواندن پیام'
        verbose_name_plural = 'وضعیت خواندن پیام‌ها'

    def __str__(self):
        return f'خواندن پیام {self.message_id} توسط {self.user_id}'
