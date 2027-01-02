Память очищается при перезапуске. Благодаря интерфейсу достаточно написать второе хранилище. Добавьте пакет Entity Framework Core:

```text
dotnet add package Microsoft.EntityFrameworkCore.Sqlite
```

```csharp
using Microsoft.EntityFrameworkCore;

class StudioDb(DbContextOptions<StudioDb> options) : DbContext(options)
{
    public DbSet<Booking> Bookings => Set<Booking>();
}

class EfBookingStore(StudioDb db) : IBookingStore
{
    public Booking Add(Booking booking)
    {
        db.Bookings.Add(booking);
        db.SaveChanges(); // база выдаёт Id
        return booking;
    }
    public Booking? Find(int id) => db.Bookings.Find(id);
    public IReadOnlyList<Booking> All() => db.Bookings.AsNoTracking().OrderBy(b => b.Id).ToList();
    public bool Remove(int id) => db.Bookings.Where(b => b.Id == id).ExecuteDelete() > 0;
}
```

В `Program.cs` подключите `using Microsoft.EntityFrameworkCore;`, а три регистрации замените так:

```csharp
builder.Services.AddDbContext<StudioDb>(o => o.UseSqlite("Data Source=studio.db"));
builder.Services.AddScoped<IBookingStore, EfBookingStore>();
builder.Services.AddScoped<BookingService>();
builder.Services.AddScoped<BookingApi>();
```

После `builder.Build()` создайте базу:

```csharp
using (var scope = app.Services.CreateScope())
    scope.ServiceProvider.GetRequiredService<StudioDb>().Database.EnsureCreated();
```

`EnsureCreated` годится для учебного проекта. Когда схема начнёт меняться, переходите на миграции.
