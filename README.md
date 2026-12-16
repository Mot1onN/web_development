# «FunFinder»

FunFinder — веб-сайт для подбора мест в Челябинске. Пользователь выбирает, хочет он покушать, поразвлечься или погулять, отвечает на несколько вопросов и получает список подходящих мест.

## Технологии

- ASP.NET Core и Blazor
- Entity Framework Core для работы с базой данных
- Git и GitHub, Visual Studio Code

## Команда

| Участник | GitHub |
| --- | --- |
| Бородулин Владислав | [@vladislavEU111](https://github.com/vladislavEU111) |
| Бутаков Дмитрий | [@DimaButakov](https://github.com/DimaButakov) |
| Корякин Данил | [@danilkoryakin2006-bit](https://github.com/danilkoryakin2006-bit) |
| Курманов Радмир | [@Mot1onN](https://github.com/Mot1onN) |
| Корнев Егор | [@EgorDoy](https://github.com/EgorDoy) |

[Техническое задание](Техническое%20задание.md)

## Запуск в VS Code

Понадобится .NET 10 SDK. Откройте папку репозитория в VS Code и выполните из её терминала:

```sh
dotnet tool restore
dotnet ef database update --project src/FunFinder.Web
dotnet build FunFinder.slnx
dotnet run --project src/FunFinder.Web --launch-profile http
```

Откройте [http://localhost:5236](http://localhost:5236). Чтобы остановить приложение, нажмите `Ctrl+C` в терминале.

## База данных

Миграция создаёт локальную базу SQLite и три категории «Покушать», «Поразвлечься» и «Погулять». Строку подключения можно переопределить переменной окружения `ConnectionStrings__FunFinder`.

Категория объединяет вопросы и места. У каждого вопроса есть варианты ответа. Поле `SortOrder` задаёт порядок вопросов в категории и ответов в вопросе. Одно место может соответствовать нескольким вариантам ответа, а один вариант может подходить нескольким местам.
