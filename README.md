# Risale Farsi

یک سایت فارسی، راست‌چین و آماده توسعه برای مطالعه کتاب‌های فارسی رساله نور.

## اجرا

```powershell
npm start
```

بعد از اجرا سایت روی این آدرس باز می‌شود:

```text
http://localhost:4173
```

## محتوای کتاب‌ها

کتاب‌های فارسی به‌صورت محلی در این مسیر قرار گرفته‌اند:

```text
assets/books/farsi/books
```

تصاویر جلد کتاب‌ها:

```text
assets/books/farsi/bookPhotos
```

فایل‌های مشترک خواندن کتاب:

```text
assets/books/common
```

برای به‌روزرسانی دوباره کتاب‌های فارسی:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\download_farsi_books.ps1
```

کتاب `گفتارها` از منبع فارسی جداگانه به‌صورت ۳۳ بخش محلی اضافه شده است. برای دریافت دوباره آن:

```powershell
node scripts\download_sozler_fa.mjs
```

## تبدیل به Django

ساختار فعلی عمدا ساده نگه داشته شده است. هر آبجکت داخل آرایه `books` می‌تواند بعدا به مدل `Book` در Django تبدیل شود:

```python
class Book(models.Model):
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=50)
    label = models.CharField(max_length=80)
    description = models.TextField()
    pdf = models.FileField(upload_to="books/")
```
