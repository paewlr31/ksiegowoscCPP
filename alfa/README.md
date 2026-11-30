# ksiegowosc-alfa (C++ / Boost)

Tor zaliczeniowy CLI: **Boost.Program_options** (`--help`) + **Boost.Multiprecision** (kwoty) + **nlohmann/json** (lib pkt 1) + **GoogleTest**.

## Wymagania na PC

- Visual Studio 2022 (MSVC)
- CMake ≥ 3.20
- `BOOST_ROOT` = np. `C:\Users\pryce\boost_1_92_0` (z zbudowanym `program_options`)

## Budowa (CMD)

```bat
cd /d C:\Users\pryce\Desktop\studia\CPP\ksiegowosc
scripts\build-alfa.cmd
```

## Pokaz na prezentację

```bat
cd /d C:\Users\pryce\Desktop\studia\CPP\ksiegowosc
alfa\build\Release\ksiegowosc-alfa.exe --help
alfa\build\Release\ksiegowosc-alfa.exe --version
alfa\build\Release\ksiegowosc-alfa.exe --demo
ctest --test-dir alfa\build -C Release --output-on-failure
```

## Co jest Boostem

| Biblioteka | Po co |
|---|---|
| Boost.Program_options | `--help`, `--demo`, `--company` |
| Boost.Multiprecision | klasa `Money` (bez `double`) |

nlohmann/json ≠ Boost (osobna lib z kryterium pkt 1).
