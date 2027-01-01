# Expo owns native project generation. Building a target never regenerates ios/ or android/.
module JobsProject
  module_function

  def execute(*command, **options)
    return if system(*command, **options)
    status = $?
    warn "Failed to run #{command.first}"
    exit(status&.exitstatus || 1)
  end

  def bundle(platform, output)
    execute 'npm', 'run', "bundle:#{platform}", '--', '--max-workers', '2'
    folder = "build/metro-#{platform}"
    metadata = JSON.parse(File.read(File.join(folder, 'metadata.json')))
    manifest = metadata.fetch('fileMetadata').fetch(platform)
    paths = [manifest.fetch('bundle')] + manifest.fetch('assets').map { |asset| asset.fetch('path') }
    paths.each do |path|
      file = File.join(folder, path)
      abort "Missing Metro output: #{file}" unless File.file?(file) && File.size?(file)
    end
    FileUtils.cp_r(folder, output)
  end

  def apk(output)
    unless File.file?('android/gradlew')
      abort 'Run npm run prebuild -- --platform android --no-install before building //:apk.'
    end
    execute 'bash', './gradlew', ':app:assembleDebug', '-PreactNativeArchitectures=arm64-v8a',
            '--no-daemon', '--console=plain', '--max-workers=3', chdir: 'android'
    file = 'android/app/build/outputs/apk/debug/app-debug.apk'
    execute 'unzip', '-tq', file
    entries = IO.popen(['unzip', '-Z1', file], &:read)
    abort 'Missing arm64 React Native library' unless $?.success? && entries.lines(chomp: true).include?('lib/arm64-v8a/libreactnative.so')
    FileUtils.cp(file, output)
  end

  def ios_app(output)
    workspace = 'ios/JobsRNDemo.xcworkspace'
    unless File.file?(File.join(workspace, 'contents.xcworkspacedata'))
      abort 'Run npm run prebuild -- --platform ios --no-install and pod install --project-directory=ios before building //:ios_app.'
    end
    # Cleaning ios/build can remove codegen inputs while both CocoaPods locks still agree.
    unless File.file?('ios/Podfile.lock') && File.file?('ios/Pods/Manifest.lock') &&
           FileUtils.compare_file('ios/Podfile.lock', 'ios/Pods/Manifest.lock') &&
           !Dir['ios/build/generated/ios/ReactCodegen/**/*-generated.mm'].empty?
      abort 'Missing ReactCodegen sources or outdated Pods. Run pod install --project-directory=ios before building //:ios_app.'
    end
    derived = 'build/ci-ios'
    execute 'xcodebuild', '-workspace', workspace, '-scheme', 'JobsRNDemo',
            '-configuration', 'Release', '-xcconfig', 'Scripts/Tools/DeploymentTarget.xcconfig',
            '-destination', 'generic/platform=iOS Simulator', '-derivedDataPath', derived,
            '-jobs', '3', 'ARCHS=arm64', 'CODE_SIGNING_ALLOWED=NO', 'COMPILER_INDEX_STORE_ENABLE=NO', 'build'
    app = File.join(derived, 'Build/Products/Release-iphonesimulator/JobsRNDemo.app')
    abort 'Missing iOS JavaScript bundle' unless File.size?(File.join(app, 'main.jsbundle'))
    metadata = JSON.parse(IO.popen(['plutil', '-convert', 'json', '-o', '-', File.join(app, 'Info.plist')], &:read))
    identifier = JSON.parse(File.read('app.json')).fetch('expo').fetch('ios').fetch('bundleIdentifier')
    abort 'Unexpected iOS bundle identifier' unless metadata.fetch('CFBundleIdentifier') == identifier
    execute 'xcrun', 'lipo', File.join(app, metadata.fetch('CFBundleExecutable')), '-verify_arch', 'arm64'
    FileUtils.cp_r(app, output)
  end

  def run(mode, output, args)
    abort "Unexpected arguments for #{mode}" unless args.empty?
    case mode
    when 'prepare'
      execute 'npm', 'ci', '--no-audit', '--no-fund'
    when 'verify'
      execute 'npm', 'run', 'check'
    when 'assemble'
      %w[android ios].each { |platform| bundle(platform, output) }
    when 'bundle_android', 'bundle_ios'
      bundle(mode.delete_prefix('bundle_'), output)
    when 'apk'
      apk(output)
    when 'ios_app'
      ios_app(output)
    else
      abort "Unknown React Native target: #{mode}"
    end
  end
end
