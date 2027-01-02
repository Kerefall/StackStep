**Dash** от Plotly — не для обычных сайтов, а для аналитических панелей: график, фильтры, таблица. HTML и JavaScript писать не нужно.

```python
from dash import Dash, Input, Output, callback, dcc, html

sales = {"Омск": [5, 7, 6], "Тверь": [2, 4, 9]}
app = Dash()
app.layout = html.Div([
    dcc.Dropdown(list(sales), "Омск", id="city"),
    dcc.Graph(id="chart"),
])

@callback(Output("chart", "figure"), Input("city", "value"))
def update(city):
    return {"data": [{"x": ["янв", "фев", "мар"], "y": sales[city]}]}

if __name__ == "__main__":
    app.run(debug=True)
```

`layout` описывает, что на странице. **Обратный вызов** связывает части: изменился список `city` — Dash вызывает функцию, а результат попадает в график.

Установка: `pip install dash`, затем откройте `http://127.0.0.1:8050`.

Функция не должна хранить выбор пользователя в глобальной переменной: она общая для всех посетителей. Всё нужное приходит через `Input`.

Dash удобен аналитикам и исследователям. Для простых прототипов часто берут Streamlit: кода меньше, но и контроля тоже. Магазин или блог на Dash делать не стоит.
