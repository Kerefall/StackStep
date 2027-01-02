cat > .git/hooks/pre-commit <<'HOOK'
#!/bin/sh
if git diff --cached | grep -q "TODO"; then
  echo "Уберите TODO"
  exit 1
fi
HOOK
chmod +x .git/hooks/pre-commit
git add app.js
git commit -m "Добавить приложение"
