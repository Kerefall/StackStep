import { z } from "zod";

const bookingSchema = z.object({});

function checkBooking(input) {
  return { data: input };
}

export default function Demo() {
  const result = checkBooking({ guest: " Анна ", email: "anna", seats: "9" });
  return <pre>{JSON.stringify(result, null, 2)}</pre>;
}
