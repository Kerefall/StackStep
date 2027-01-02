import { useState } from "react";
import { Link, MemoryRouter, Navigate, Outlet, Route, Routes, useNavigate, useParams } from "react-router";

const products = [
  { id: 1, title: "Чай" },
  { id: 2, title: "Кофе" },
];

function Layout() {
  return (
    <>
      <nav>
        <Link to="/">Каталог</Link> <Link to="/orders">Заказы</Link>
      </nav>
      <Outlet />
    </>
  );
}

function Catalog() {
  return products.map((product) => (
    <p key={product.id}>
      <Link to={`/products/${product.id}`}>{product.title}</Link>
    </p>
  ));
}

function ProductPage({ onBuy }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = products.find((item) => item.id === Number(id));
  if (!product) return <p>Товар не найден</p>;

  function handleBuy() {
    onBuy(product);
    navigate("/orders");
  }

  return (
    <>
      <h1>{product.title}</h1>
      <button onClick={handleBuy}>Купить</button>
    </>
  );
}

function Orders({ orders }) {
  return <ul>{orders.map((order) => <li key={order.key}>{order.title}</li>)}</ul>;
}

function RequireUser({ user }) {
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export default function Shop({ user }) {
  const [orders, setOrders] = useState([]);

  function buy(product) {
    setOrders((current) => [...current, { key: crypto.randomUUID(), title: product.title }]);
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Catalog />} />
        <Route path="/products/:id" element={<ProductPage onBuy={buy} />} />
        <Route path="/login" element={<h1>Вход</h1>} />
        <Route element={<RequireUser user={user} />}>
          <Route path="/orders" element={<Orders orders={orders} />} />
        </Route>
      </Route>
    </Routes>
  );
}

export function Preview() {
  return <MemoryRouter><Shop user={{ name: "Анна" }} /></MemoryRouter>;
}
