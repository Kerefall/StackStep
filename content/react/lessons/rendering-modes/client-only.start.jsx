import { useEffect, useState } from "react";

export default function LocalDate({ timestamp, format }) {
  return <time>{format(timestamp)}</time>;
}

const local = (value) => new Date(value).toLocaleString("ru");

export function Preview() {
  return <LocalDate timestamp={0} format={local} />;
}
