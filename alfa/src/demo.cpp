#include "ksiegowosc/demo.hpp"
#include "ksiegowosc/money.hpp"
#include "podatki.hpp"

#include <nlohmann/json.hpp>
#include <sstream>
#include <boost/version.hpp>

namespace ksiegowosc {

std::string run_demo(const std::string& company_name) {
  // FV: 1000 zl netto, VAT 23%
  const long long netto_gr = 100000;
  const long long vat_gr = vat_od_procentu_gr(netto_gr, 23);
  const long long brutto_gr = netto_gr + vat_gr;
  const long long cit_gr = cit_od_przychodu_gr(netto_gr, 9);

  Money netto = Money::from_grosze(netto_gr);
  Money vat = Money::from_grosze(vat_gr);
  Money brutto = Money::from_grosze(brutto_gr);

  // Auto-dekret: Wn 200 / Ma 700 / Ma 220
  nlohmann::json j = {
      {"program", "ksiegowosc-alfa"},
      {"boost_version", BOOST_LIB_VERSION},
      {"company", company_name},
      {"invoice", {
          {"netto", netto.str()},
          {"vat_23", vat.str()},
          {"brutto", brutto.str()},
      }},
      {"cit_9_szacunek", Money::from_grosze(cit_gr).str()},
      {"dekret", {
          {"wn", {{{"konto", "200"}, {"kwota", brutto.str()}}}},
          {"ma", {
              {{"konto", "700"}, {"kwota", netto.str()}},
              {{"konto", "220"}, {"kwota", vat.str()}},
          }},
      }},
      {"lib_pkt1", "nlohmann/json"},
      {"boost", {"program_options", "multiprecision"}},
  };

  std::ostringstream out;
  out << "=== DEMO ksiegowosc-alfa ===\n";
  out << "Spolka: " << company_name << "\n";
  out << "Boost: " << BOOST_LIB_VERSION << " (Program_options + Multiprecision)\n";
  out << "FV netto " << netto.str() << " + VAT " << vat.str() << " = " << brutto.str() << "\n";
  out << "CIT 9% szacunek: " << Money::from_grosze(cit_gr).str() << "\n";
  out << "Dekret: Wn 200 " << brutto.str() << " / Ma 700 " << netto.str()
      << " / Ma 220 " << vat.str() << "\n";
  out << "--- eksport JSON (nlohmann) ---\n";
  out << j.dump(2) << "\n";
  return out.str();
}

}  // namespace ksiegowosc
