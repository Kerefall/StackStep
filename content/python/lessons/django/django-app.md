**Django** приносит всё сразу: работу с базой через классы (**ORM**), миграции, вход пользователей, формы, защиту и готовую админку.

```python
from django.db import models
from django.http import JsonResponse

class Book(models.Model):
    title = models.CharField(max_length=200)
    year = models.IntegerField()

def new_books(request):
    books = Book.objects.filter(year__gte=2020).order_by("title")
    return JsonResponse({"books": [b.title for b in books]})
```

Класс описывает таблицу, а `filter(year__gte=2020)` превращается в SQL-запрос «год не меньше 2020». В настоящем проекте модель лежит в `models.py`, обработчик — в `views.py`, адрес подключают в `urls.py`.

## Попробуйте у себя

```text
pip install django
django-admin startproject mysite
cd mysite
python manage.py migrate
python manage.py runserver
```

Django выбирают для магазинов, порталов, внутренних систем — там, где есть база, пользователи и администраторы. Для API к нему обычно добавляют Django REST framework.

Цена — объём: структура проекта задана, и учиться дольше. Для долгой жизни проекта берите версию с пометкой **LTS**, у неё поддержка длиннее.
