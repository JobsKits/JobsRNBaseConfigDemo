#include "RNOH/PackageProvider.h"
#include "RNOHPackagesFactory.h"
#include "generated/RNOHGeneratedPackage.h"

namespace rnoh {
std::vector<Package::Shared> PackageProvider::getPackages(Package::Context context) {
    auto packages = createRNOHPackages(context);
    packages.emplace_back(std::make_shared<RNOHGeneratedPackage>(context));
    return packages;
}
}
