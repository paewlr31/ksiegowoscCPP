#include "ksiegowosc/money.hpp"
#include "podatki.hpp"
#include <iostream>

static int failed = 0;

#define CHECK(name, cond) do { \
  if (cond) std::cout << "  OK  " << name << "\n"; \
  else { std::cout << "  FAIL  " << name << "\n"; ++failed; } \
} while (0)

int main() {
  std::cout << "=== alfa_tests (Boost.Multiprecision + VAT) ===\n";
  CHECK("VAT 23% 1000zl", vat_od_procentu_gr(100000, 23) == 23000);
  CHECK("CIT 9%", cit_od_przychodu_gr(1000000, 9) == 90000);
  auto m = ksiegowosc::Money::from_grosze(123000);
  CHECK("Money grosze", m.to_grosze() == 123000);
  auto a = ksiegowosc::Money::from_grosze(100000);
  auto b = ksiegowosc::Money::from_grosze(23000);
  CHECK("Money add", (a + b).to_grosze() == 123000);
  if (failed) {
    std::cout << "TESTY CZERWONE\n";
    return 1;
  }
  std::cout << "TESTY ZIELONE\n";
  return 0;
}
