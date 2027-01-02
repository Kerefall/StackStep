Бывает, что общего сервера нет: изменения передают файлом или почтой. Так до сих пор развивается ядро Linux. **Патч** — текстовое описание изменений.

`git format-patch` сохраняет каждый коммит в отдельный файл вместе с автором и сообщением:

```text
$ git format-patch -1
0001-Raise-coffee-price.patch
$ cat 0001-*.patch
From 6405981812a2115a9924d10e36a36647a8ec77e0 Mon Sep 17 00:00:00 2001
From: Boris Kim <boris@example.com>
Date: Mon, 2 Mar 2026 10:21:00 +0300
Subject: [PATCH] Raise coffee price

---
 menu.txt | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

diff --git a/menu.txt b/menu.txt
index 1b9cbcb..4d4c6a1 100644
--- a/menu.txt
+++ b/menu.txt
@@ -1 +1 @@
-кофе 150
+кофе 180
--
2.50.1 (Apple Git-155)
```
