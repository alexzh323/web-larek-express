
## Проверка API

Запустите backend и тестовую базу, затем в отдельной папке выполните:

```bash
git clone --branch sprint-14-v1 --depth 1 https://git.sourcecraft.dev/practicum/tests-web-larek-express.git
cd tests-web-larek-express
BASE_URL=http://localhost/api/ bash api/run.sh --project=base
```

В CI используется Node.js 22.23.5. Проверки изменяют данные: используйте отдельную тестовую базу. Результаты выводятся в консоль и `api/test-results/results.json`.
