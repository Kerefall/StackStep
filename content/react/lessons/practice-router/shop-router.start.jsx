import { useState } from "react";
import { Link, MemoryRouter, Navigate, Outlet, Route, Routes, useNavigate, useParams } from "react-router";

const products = [
  { id: 1, title: "Чай" },
  { id: 2, title: "Кофе" },
];

function ProductPage({ onBuy }) {
  return null;
}

export default function Shop({ user }) {
  const [orders, setOrders] = useState([]);

  return <Routes></Routes>;
}

export function Preview() {
  return <MemoryRouter><Shop user={{ name: "Анна" }} /></MemoryRouter>;
}
