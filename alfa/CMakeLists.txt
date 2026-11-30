cmake_minimum_required(VERSION 3.20)
project(ksiegowosc-alfa LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Boost: Program_options (link) + Multiprecision (header-only via Boost::headers)
# Na Twoim PC: BOOST_ROOT=C:\Users\pryce\boost_1_92_0 (b2 stage)
if(DEFINED ENV{BOOST_ROOT} AND NOT BOOST_ROOT)
  set(BOOST_ROOT "$ENV{BOOST_ROOT}")
endif()
list(PREPEND CMAKE_PREFIX_PATH "${BOOST_ROOT}/stage")
cmake_policy(SET CMP0167 NEW)
find_package(Boost 1.82 CONFIG REQUIRED COMPONENTS program_options headers)

# nlohmann/json = lib pkt 1 (vendored single-header — bez FetchContent)
add_library(nlohmann_json INTERFACE)
target_include_directories(nlohmann_json INTERFACE ${CMAKE_CURRENT_SOURCE_DIR}/third_party)

add_executable(ksiegowosc-alfa
  src/main.cpp
  src/demo.cpp
  ../core/podatki.cpp
)

target_include_directories(ksiegowosc-alfa PRIVATE
  ${CMAKE_CURRENT_SOURCE_DIR}/include
  ${CMAKE_CURRENT_SOURCE_DIR}/../core
)

target_link_libraries(ksiegowosc-alfa PRIVATE
  Boost::program_options
  Boost::headers
  nlohmann_json
)

# Proste testy C++ (bez pobierania GoogleTest z sieci — weryfikowalne ctest)
enable_testing()
add_executable(alfa_tests
  tests/test_runner.cpp
  ../core/podatki.cpp
)
target_include_directories(alfa_tests PRIVATE
  ${CMAKE_CURRENT_SOURCE_DIR}/include
  ${CMAKE_CURRENT_SOURCE_DIR}/../core
)
target_link_libraries(alfa_tests PRIVATE Boost::headers)
add_test(NAME alfa_unit COMMAND alfa_tests)
