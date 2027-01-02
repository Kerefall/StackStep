mkdir -p .github/workflows
cat > .github/workflows/ci.yml <<'YAML'
name: CI
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: npm test
YAML
git add .github
git commit -m "Добавить CI"
