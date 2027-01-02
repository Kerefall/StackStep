Показать состояние в README можно картинкой, которую создаёт GitHub:

```text
![CI](https://github.com/cafe-team/site/actions/workflows/ci.yml/badge.svg?branch=main)
```

А чтобы красная проверка действительно останавливала слияние, сделайте её обязательной в правилах ветки. Учтите: если процесс пропущен из-за фильтра `paths`, обязательная проверка останется в ожидании, и PR не сольётся.

Из терминала: `gh run list`, `gh run view --log-failed`, `gh run watch`.
