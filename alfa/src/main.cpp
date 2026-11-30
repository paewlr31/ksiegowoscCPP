/**
 * CLI alfy zaliczeniowej — Boost.Program_options = --help / tryby.
 * Kompilacja: patrz alfa/README.md albo scripts\build-alfa.cmd
 */
#include "ksiegowosc/demo.hpp"

#include <boost/program_options.hpp>
#include <boost/version.hpp>
#include <iostream>
#include <string>

namespace po = boost::program_options;

int main(int argc, char** argv) {
  try {
    std::string company = "WebShop Sp. z o.o.";
    po::options_description desc("ksiegowosc-alfa — silnik ksiegowy (C++ / Boost)\n\nOpcje");
    desc.add_options()
        ("help,h", "pokaz pomoc (kryterium kursu: pomoc w aplikacji)")
        ("version,v", "wersja programu i Boost")
        ("demo", "scenariusz: FV → VAT → CIT → dekret → JSON")
        ("export", "jak --demo, wynik pod eksport")
        ("company", po::value<std::string>(&company)->default_value(company),
         "nazwa spolki do demo");

    po::variables_map vm;
    po::store(po::parse_command_line(argc, argv, desc), vm);
    po::notify(vm);

    if (vm.count("help") || argc == 1) {
      std::cout << desc << "\n";
      std::cout << "Przyklady:\n"
                << "  ksiegowosc-alfa --help\n"
                << "  ksiegowosc-alfa --demo\n"
                << "  ksiegowosc-alfa --demo --company \"Moja Sp. z o.o.\"\n"
                << "\nBiblioteki: Boost.Program_options, Boost.Multiprecision, nlohmann/json\n";
      return 0;
    }

    if (vm.count("version")) {
      std::cout << "ksiegowosc-alfa 1.0\n"
                << "Boost " << BOOST_LIB_VERSION << " (" << BOOST_VERSION << ")\n";
      return 0;
    }

    if (vm.count("demo") || vm.count("export")) {
      std::cout << ksiegowosc::run_demo(company);
      return 0;
    }

    std::cout << desc << "\n";
    return 0;
  } catch (const std::exception& e) {
    std::cerr << "Blad: " << e.what() << "\n";
    return 1;
  }
}
