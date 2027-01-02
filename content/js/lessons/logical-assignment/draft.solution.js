let title = '';
let views;
let limit = 0;

title ||= 'Черновик';
views ??= 0;
limit ??= 10;

console.log(`${title}, просмотров: ${views}, лимит: ${limit}`);
