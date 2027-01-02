Все системы делают одно: берут код, выполняют команды, показывают результат. Различаются имя файла и слова в нём.

**Azure Pipelines**, часть Azure DevOps, файл `azure-pipelines.yml`:

```yaml
pool: { vmImage: ubuntu-latest }
steps:
  - script: dotnet test
```

**GitLab CI/CD**, файл `.gitlab-ci.yml`:

```yaml
test:
  image: mcr.microsoft.com/dotnet/sdk:10.0
  script:
    - dotnet test
```

**CircleCI**, файл `.circleci/config.yml`:

```yaml
version: 2.1
jobs:
  test:
    docker: [{ image: mcr.microsoft.com/dotnet/sdk:10.0 }]
    steps: [checkout, { run: dotnet test }]
workflows:
  main: { jobs: [test] }
```

Везде есть общие понятия: этапы идут по порядку, задания можно выполнять параллельно, а секреты хранятся в настройках проекта, не в файле. Поэтому, освоив одну систему, в другой вы разберётесь быстро.

Обычно берут то, что ближе к месту хранения кода.
