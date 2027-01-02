Что установить, описывает файл `.devcontainer/devcontainer.json`:

```text
{
  "name": "Кафе",
  "image": "mcr.microsoft.com/devcontainers/javascript-node:22",
  "postCreateCommand": "npm ci",
  "forwardPorts": [3000]
}
```

Каждый, кто откроет codespace, получит одну и ту же версию Node.js и готовые зависимости. Файл работает и без облака: VS Code умеет запускать такой контейнер локально через Docker.

Коммиты в codespace обычные. Не забудьте `git push`: вместе с удалённым codespace пропадёт всё неотправленное.
