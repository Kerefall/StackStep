cat > .git/hooks/post-checkout <<'HOOK'
#!/bin/sh
echo "Проверьте зависимости"
HOOK
chmod +x .git/hooks/post-checkout
git switch update
