В классе `Worker` напишите `RunAsync(List<string> items, Func<string, Task> handle, CancellationToken token)`. Перед каждым элементом проверяйте отмену. Если она запрошена, прекратите работу **без исключения** и верните число обработанных элементов.

Узнать об отмене без исключения помогает `token.IsCancellationRequested`.
