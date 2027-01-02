Папку с кодом превращает в проект файл `.csproj`:

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Dapper" Version="2.1.66" />
    <ProjectReference Include="../Shop.Core/Shop.Core.csproj" />
  </ItemGroup>
</Project>
```

- `TargetFramework` — версия .NET;
- `Nullable` включает проверки на `null`;
- `ImplicitUsings` подключает частые пространства имён;
- `PackageReference` — библиотека с сайта nuget.org;
- `ProjectReference` — другой ваш проект.

Файлы `.cs` перечислять не нужно: берутся все из папки.

Несколько проектов объединяют в **решение**, файл `.slnx` (раньше `.sln`). Типичный набор: сам сервис, библиотека с логикой и проект с тестами.
