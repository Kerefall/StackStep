await Check.Test("GET", () => { Check.Equal(200, Http.Status("GET", true, true)); Check.Equal(404, Http.Status("GET", false, true)); });
await Check.Test("DELETE", () => { Check.Equal(204, Http.Status("DELETE", true, true)); Check.Equal(404, Http.Status("DELETE", false, true)); });
await Check.Test("POST", () => { Check.Equal(201, Http.Status("POST", false, true)); Check.Equal(409, Http.Status("POST", true, true)); Check.Equal(400, Http.Status("POST", true, false)); });
await Check.Test("PUT", () => { Check.Equal(200, Http.Status("PUT", true, true)); Check.Equal(404, Http.Status("PUT", false, true)); Check.Equal(400, Http.Status("PUT", false, false)); });
await Check.Test("неизвестный метод", () => Check.Equal(405, Http.Status("JUMP", true, true)));
