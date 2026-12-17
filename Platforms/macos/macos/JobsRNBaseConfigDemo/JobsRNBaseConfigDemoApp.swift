//
//  JobsRNBaseConfigDemoApp.swift
//  JobsRNBaseConfigDemo
//
//  Created by Jobs on 2026年12月17日，星期四.
//

import SwiftUI
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider

@main
struct JobsRNBaseConfigDemoApp: App {
    @NSApplicationDelegateAdaptor(ReactHost.self) private var host

    var body: some Scene {
        Window("Jobs RN", id: "catalog") {
            CatalogView(factory: host.factory)
        }
        .defaultSize(width: 1100, height: 760)
    }
}

private final class ReactHost: NSObject,
                               NSApplicationDelegate {
    // 工厂对代理持有弱引用，必须跟随应用保留代理。
    private let source = BundleSource()

    lazy var factory: RCTReactNativeFactory = {
        source.dependencyProvider = RCTAppDependencyProvider()
        return RCTReactNativeFactory(delegate: source)
    }()
}

private final class BundleSource: RCTDefaultReactNativeFactoryDelegate {
    override func sourceURL(for bridge: RCTBridge) -> URL? {
        return bundleURL()
    }

    override func bundleURL() -> URL? {
#if DEBUG
        return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
        return Bundle.main.url(forResource: "main",
                               withExtension: "jsbundle")
#endif
    }
}

private struct CatalogView: NSViewRepresentable {
    let factory: RCTReactNativeFactory

    func makeNSView(context: Context) -> NSView {
        return factory.rootViewFactory.view(withModuleName: "JobsRNBaseConfigDemo")
    }

    func updateNSView(
        _ nsView: NSView,
        context: Context
    ) {}
}
