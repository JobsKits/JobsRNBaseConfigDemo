cmake_minimum_required(VERSION 3.13)
project(JobsRNBaseConfigDemo)

set(RNOH_APP_DIR "${CMAKE_CURRENT_SOURCE_DIR}")
set(NODE_MODULES "${RNOH_APP_DIR}/../../../../../node_modules")
set(OH_MODULES_DIR "${RNOH_APP_DIR}/../../../../oh_modules")
set(RNOH_CPP_DIR "${OH_MODULES_DIR}/@rnoh/react-native-openharmony/src/main/cpp")
set(RNOH_GENERATED_DIR "${RNOH_APP_DIR}/generated")
set(LOG_VERBOSITY_LEVEL 1)
set(CMAKE_ASM_FLAGS "-Wno-error=unused-command-line-argument -Qunused-arguments")

add_subdirectory("${RNOH_CPP_DIR}" rnoh)
include("${RNOH_APP_DIR}/autolinking.cmake")
file(GLOB GENERATED_SOURCES CONFIGURE_DEPENDS "${RNOH_GENERATED_DIR}/*.cpp")

add_library(rnoh_app SHARED
    PackageProvider.cpp
    "${RNOH_CPP_DIR}/RNOHAppNapiBridge.cpp"
    ${GENERATED_SOURCES}
)
target_link_libraries(rnoh_app PUBLIC rnoh)
autolink_libraries(rnoh_app)
