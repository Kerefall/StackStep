await Check.Test("обычная бронь", () => Check.Equal(6, Booking.Reserve(10, 4)));
await Check.Test("все места", () => Check.Equal(0, Booking.Reserve(4, 4)));
await Check.Test("гостей нет", () => Check.Throws<ArgumentOutOfRangeException>(() => { Booking.Reserve(10, 0); }));
await Check.Test("мест мало", () => Check.Throws<InvalidOperationException>(() => { Booking.Reserve(3, 5); }));
await Check.Test("сообщение", () =>
{
    string message = "";
    try
    {
        Booking.Reserve(3, 5);
    }
    catch (InvalidOperationException e)
    {
        message = e.Message;
    }
    Check.Equal("Свободно мест: 3", message);
});
