У merge-коммита два родителя. Чтобы отменить его, Git должен знать, относительно какого считать изменения. Это задаёт `-m`:

```text
$ git revert --no-edit HEAD
error: commit 6cc1932f496709035092131bf60fa3abaec883a5 is a merge but no -m option was given.
fatal: revert failed
$ git revert --no-edit -m 1 HEAD
[main 73a403a] Revert "Слить ветку promo"
 Date: Mon Mar 2 10:49:00 2026 +0300
 1 file changed, 1 deletion(-)
 delete mode 100644 promo.html
$ ls
index.html
phone.txt
```

`-m 1` — первый родитель, то есть ветка, **в которую** вливали. Почти всегда нужен именно он: состояние возвращается к тому, что было в `main` до слияния.
