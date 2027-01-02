await test('теги и кавычки', () => assertEqual(escapeHtml('<b>"Чай" & мёд</b>'), '&lt;b&gt;&quot;Чай&quot; &amp; мёд&lt;/b&gt;'));
await test('апостроф', () => assertEqual(escapeHtml("a'b"), 'a&#39;b'));
await test('уже закодированный текст', () => assertEqual(escapeHtml('&lt;'), '&amp;lt;'));
await test('обычный текст', () => assertEqual(escapeHtml('привет'), 'привет'));
