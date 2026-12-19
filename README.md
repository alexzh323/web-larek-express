## Проверка API

Запустите backend и отдельную тестовую базу, затем в отдельной папке выполните:

```bash
git clone --branch sprint-14-v1 --depth 1 https://git.sourcecraft.dev/practicum/tests-web-larek-express.git
cd tests-web-larek-express
BASE_URL=http://localhost/api/ bash api/run.sh --project=admin
```

В workflow этой ветки задан `--project=admin`. Проверки создают данные и должны запускаться на отдельной тестовой базе.
