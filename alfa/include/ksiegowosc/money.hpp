#pragma once
/**
 * Kwoty pieniężne — Boost.Multiprecision (kryterium kursu +0,5).
 * Nie używamy double do VAT/CIT.
 */
#include <boost/multiprecision/cpp_dec_float.hpp>
#include <string>
#include <sstream>
#include <iomanip>

namespace ksiegowosc {

using Dec = boost::multiprecision::cpp_dec_float_50;

class Money {
 public:
  Money() : v_(0) {}
  explicit Money(Dec v) : v_(v) {}
  explicit Money(const char* s) : v_(s) {}
  explicit Money(double zl) : v_(zl) {}

  static Money from_grosze(long long gr) {
    return Money(Dec(gr) / Dec(100));
  }

  long long to_grosze() const {
    Dec scaled = v_ * Dec(100);
    return static_cast<long long>(scaled.convert_to<long double>() + (scaled >= 0 ? 0.5 : -0.5));
  }

  Money operator+(Money o) const { return Money(Dec(v_ + o.v_)); }
  Money operator-(Money o) const { return Money(Dec(v_ - o.v_)); }
  Money operator*(const Dec& f) const { return Money(Dec(v_ * f)); }

  Dec const& raw() const { return v_; }

  std::string str() const {
    std::ostringstream os;
    os << std::fixed << std::setprecision(2) << v_.convert_to<double>();
    return os.str() + " zl";
  }

 private:
  Dec v_;
};

/** VAT od netto — ta sama reguła groszy; Money trzyma kwoty bez double. */
inline long long vat_mp_grosze(long long netto_gr, int procent) {
  if (procent <= 0 || netto_gr == 0) return 0;
  long long abs_gr = netto_gr < 0 ? -netto_gr : netto_gr;
  long long znak = netto_gr < 0 ? -1 : 1;
  return znak * ((abs_gr * procent + 50) / 100);
}

}  // namespace ksiegowosc
