git init
echo "start()" > app.js && git add app.js
cat > .git/hooks/commit-msg <<'HOOK'
#!/bin/sh
if ! grep -qE "^#[0-9]+ " "$1"; then
  echo "Начните с номера задачи"
  exit 1
fi
HOOK
chmod +x .git/hooks/commit-msg
