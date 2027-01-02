import { z } from "zod";

const bookingSchema = z.object({
  guest: z.string().trim().min(1, "Введите имя"),
  email: z.email("Неверная почта"),
  seats: z.coerce.number().int().min(1, "Минимум 1 место").max(6, "Максимум 6 мест"),
});

function checkBooking(input) {
  const result = bookingSchema.safeParse(input);
  if (result.success) return { data: result.data };
  const errors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (!(field in errors)) errors[field] = issue.message;
  }
  return { errors };
}

export default function Demo() {
  const result = checkBooking({ guest: " Анна ", email: "anna", seats: "9" });
  return <pre>{JSON.stringify(result, null, 2)}</pre>;
}
