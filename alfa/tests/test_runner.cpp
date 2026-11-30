/**
 * Dużo scenariuszy pod ctest / alfa_tests.exe
 * Uruchom: alfa\build\Release\alfa_tests.exe
 *      lub: ctest --test-dir alfa\build -C Release --output-on-failure
 */
#include "ksiegowosc/money.hpp"
#include "podatki.hpp"
#include <cmath>
#include <iostream>
#include <string>
#include <vector>

static int failed = 0;
static int passed = 0;
static std::string suite;

#define CHECK(name, cond)                                                          \
  do {                                                                             \
    if (cond) {                                                                    \
      ++passed;                                                                    \
      std::cout << "  OK  [" << suite << "] " << name << "\n";                      \
    } else {                                                                       \
      ++failed;                                                                    \
      std::cout << "  FAIL  [" << suite << "] " << name << "\n";                    \
    }                                                                              \
  } while (0)

static bool balans(long long wn, long long ma) { return wn == ma; }

/** Auto FV w groszach: Wn 200 brutto / Ma 700 netto / Ma 220 VAT */
static void dekret_fv_gr(long long netto, long long vat, long long& wn200, long long& ma700,
                         long long& ma220) {
  wn200 = netto + vat;
  ma700 = netto;
  ma220 = vat;
}

int main() {
  std::cout << "=== alfa_tests — wiele scenariuszy (Boost Money + podatki) ===\n\n";

  // ——— VAT ———
  suite = "VAT";
  CHECK("23% od 1000 zl", vat_od_procentu_gr(100000, 23) == 23000);
  CHECK("23% od 1 zl", vat_od_procentu_gr(100, 23) == 23);
  CHECK("8% od 1000 zl", vat_od_procentu_gr(100000, 8) == 8000);
  CHECK("5% od 1000 zl", vat_od_procentu_gr(100000, 5) == 5000);
  CHECK("0% zwolnienie", vat_od_procentu_gr(100000, 0) == 0);
  CHECK("VAT od 0 netto = 0", vat_od_procentu_gr(0, 23) == 0);
  CHECK("korekta ujemna -1000@23%", vat_od_procentu_gr(-100000, 23) == -23000);
  CHECK("platnik=1 → 23%", vat_od_netto_gr(100000, 1) == 23000);
  CHECK("platnik=0 → 0%", vat_od_netto_gr(100000, 0) == 0);
  CHECK("zaokraglenie 0.01@23% (1gr*23+50)/100", vat_od_procentu_gr(1, 23) == 0);  // (23+50)/100=0
  CHECK("zaokraglenie 3gr@23%", vat_od_procentu_gr(3, 23) == 1);                   // (69+50)/100=1

  // ——— CIT ———
  suite = "CIT";
  CHECK("9% od 10000 zl", cit_od_przychodu_gr(1000000, 9) == 90000);
  CHECK("19% od 10000 zl", cit_od_przychodu_gr(1000000, 19) == 190000);
  CHECK("9% od 1 zl", cit_od_przychodu_gr(100, 9) == 9);
  CHECK("strata -500 → 0", cit_od_przychodu_gr(-50000, 9) == 0);
  CHECK("przychod 0 → 0", cit_od_przychodu_gr(0, 9) == 0);
  CHECK("stawka 0 → 0", cit_od_przychodu_gr(1000000, 0) == 0);
  CHECK("duza kwota 1mln zl @9%", cit_od_przychodu_gr(100000000, 9) == 9000000);

  // ——— Money (Boost.Multiprecision) ———
  suite = "Money";
  {
    auto m = ksiegowosc::Money::from_grosze(12345);
    CHECK("from_grosze 123.45", m.to_grosze() == 12345);
  }
  {
    auto a = ksiegowosc::Money::from_grosze(100000);
    auto b = ksiegowosc::Money::from_grosze(23000);
    CHECK("1000+230=1230", (a + b).to_grosze() == 123000);
    CHECK("1230-230=1000", ((a + b) - b).to_grosze() == 100000);
  }
  {
    auto z = ksiegowosc::Money::from_grosze(0);
    CHECK("zero", z.to_grosze() == 0);
  }
  {
    auto a = ksiegowosc::Money::from_grosze(1);
    auto b = ksiegowosc::Money::from_grosze(1);
    CHECK("1gr+1gr=2gr", (a + b).to_grosze() == 2);
  }
  {
    ksiegowosc::Money m("1000.50");
    CHECK("z stringa 1000.50", m.to_grosze() == 100050);
  }
  {
    auto netto = ksiegowosc::Money::from_grosze(100000);
    auto vat = ksiegowosc::Money::from_grosze(vat_od_procentu_gr(100000, 23));
    CHECK("Money spina sie z VAT 23%", (netto + vat).to_grosze() == 123000);
  }

  // ——— Dekret FV (scenariusze księgowe) ———
  suite = "DekretFV";
  {
    long long wn = 0, ma7 = 0, ma2 = 0;
    dekret_fv_gr(100000, 23000, wn, ma7, ma2);
    CHECK("S1 WebShop 1000+23%: Wn=Ma", balans(wn, ma7 + ma2));
    CHECK("S1 konto 200=1230", wn == 123000);
    CHECK("S1 konto 700=1000", ma7 == 100000);
    CHECK("S1 konto 220=230", ma2 == 23000);
  }
  {
    long long wn = 0, ma7 = 0, ma2 = 0;
    dekret_fv_gr(100000, 0, wn, ma7, ma2);
    CHECK("S2 zwolnienie VAT: Wn=Ma", balans(wn, ma7 + ma2));
    CHECK("S2 brutto=netto", wn == 100000 && ma2 == 0);
  }
  {
    long long wn = 0, ma7 = 0, ma2 = 0;
    dekret_fv_gr(50000, 4000, wn, ma7, ma2);  // 8%
    CHECK("S3 usluga 8%: bilans", balans(wn, ma7 + ma2));
    CHECK("S3 brutto 540", wn == 54000);
  }
  {
    long long wn = 0, ma7 = 0, ma2 = 0;
    dekret_fv_gr(200000, 10000, wn, ma7, ma2);  // 5%
    CHECK("S4 towar 5%: bilans", balans(wn, ma7 + ma2));
  }
  {
    // korekta: ujemna FV
    long long netto = -100000;
    long long vat = vat_od_procentu_gr(netto, 23);
    CHECK("S5 korekta VAT ujemny", vat == -23000);
    CHECK("S5 korekta brutto -1230", netto + vat == -123000);
  }
  {
    // trzy faktury jak w scenariuszu WWW
    long long sum_netto = 100000 + 250000 + 400000;
    long long sum_vat = vat_od_procentu_gr(100000, 23) + vat_od_procentu_gr(250000, 23) +
                        vat_od_procentu_gr(400000, 23);
    CHECK("S6 trzy FV WWW netto 7500", sum_netto == 750000);
    CHECK("S6 trzy FV VAT 1725", sum_vat == 172500);
    CHECK("S6 brutto 9225", sum_netto + sum_vat == 922500);
  }

  // ——— Scenariusz roku / CIT od wyniku ———
  suite = "Rok";
  {
    long long przychody = 750000;  // netto
    long long koszty = 200000;
    long long wynik = przychody - koszty;
    long long cit9 = cit_od_przychodu_gr(wynik, 9);
    long long cit19 = cit_od_przychodu_gr(wynik, 19);
    CHECK("wynik 5500 zl", wynik == 550000);
    CHECK("CIT 9% od wyniku", cit9 == 49500);
    CHECK("CIT 19% od wyniku", cit19 == 104500);
  }
  {
    long long wynik = -100000;
    CHECK("strata → CIT 9% = 0", cit_od_przychodu_gr(wynik, 9) == 0);
  }
  {
    // koszty > przychodów
    long long w = 100000 - 300000;
    CHECK("wynik ujemny -2000", w == -200000);
    CHECK("nie placisz CIT od straty", cit_od_przychodu_gr(w, 9) == 0);
  }

  // ——— Koszt zakupowy (symulacja Wn 400+220 / Ma 210) ———
  suite = "Koszt";
  {
    long long netto = 10000;  // 100 zl
    long long vat = vat_od_procentu_gr(netto, 23);
    long long wn = netto + vat;
    long long ma = wn;  // 210
    CHECK("zakup 100+23%: bilans", balans(wn, ma));
    CHECK("VAT naliczony 23", vat == 2300);
  }

  // ——— Spójność demo WebShop ———
  suite = "DemoWebShop";
  {
    long long netto = 100000;
    long long vat = vat_od_procentu_gr(netto, 23);
    long long brutto = netto + vat;
    long long cit = cit_od_przychodu_gr(netto, 9);
    CHECK("demo netto 1000", netto == 100000);
    CHECK("demo vat 230", vat == 23000);
    CHECK("demo brutto 1230", brutto == 123000);
    CHECK("demo CIT9 90", cit == 9000);
    long long wn = 0, ma7 = 0, ma2 = 0;
    dekret_fv_gr(netto, vat, wn, ma7, ma2);
    CHECK("demo dekret zbilansowany", balans(wn, ma7 + ma2));
  }

  std::cout << "\n=== Wynik: " << passed << " OK, " << failed << " FAIL ===\n";
  if (failed) {
    std::cout << "TESTY CZERWONE\n";
    return 1;
  }
  std::cout << "TESTY ZIELONE (" << passed << " scenariuszy)\n";
  return 0;
}
