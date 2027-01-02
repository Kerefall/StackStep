await Check.Test("всё в порядке", () => Check.Equal("start=0 stop=0", Cluster.Reconcile(2, [true, true])));
await Check.Test("одна упала", () => Check.Equal("start=1 stop=1", Cluster.Reconcile(3, [true, false, true])));
await Check.Test("лишние", () => Check.Equal("start=0 stop=3", Cluster.Reconcile(1, [true, true, false, true])));
await Check.Test("пусто", () => Check.Equal("start=3 stop=0", Cluster.Reconcile(3, [])));
