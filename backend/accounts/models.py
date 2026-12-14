from django.db import models

from django.contrib.auth.models import AbstractUser

from django.conf import settings

class User(AbstractUser):
    class Role(models.TextChoices):
        CUSTOMER ='customer','مشتری'
        ADMIN = 'admin','مدیر'
        SUPER_ADMIN = 'super_admin','مدیر ارشد'

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.CUSTOMER
    )

    phone = models.CharField(
        max_length=11,
        blank= True
    )

    def __str__(self):
        return self.username

# Address

class Address(models.Model):
    user = models .ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete= models.CASCADE,
        related_name='addresses'
    )
    title = models.CharField(max_length=100)
    province = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    address = models.TextField()
    postal_code = models.CharField(max_length=10)
    phone = models.CharField(max_length=11)

    latitude = models.DecimalField(
        max_digits=10,
        decimal_places=7,
        null=True,
        blank=True,
    )

    longitude = models.DecimalField(
        max_digits=10,
        decimal_places=7,
        null=True,
        blank=True,
    )


    def __str__(self):
        return f"{self.title} - {self.user.username}"

class EmailOTP(models.Model):
    class Purpose(models.TextChoices):
        REGISTER = "register", "ثبت‌نام"
        LOGIN = "login", "ورود"

    email = models.EmailField(db_index=True)
    code_hash = models.CharField(max_length=128)
    purpose = models.CharField(
        max_length=10,
        choices=Purpose.choices,
    )
    first_name = models.CharField(max_length=150, blank=True)
    last_name = models.CharField(max_length=150, blank=True)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.email} - {self.purpose}"
