import 'dart:async';
import 'dart:io';

Future<void> main(List<String> arguments) async {
  if (arguments.length < 2 ||
      arguments.length > 3 ||
      !{'ios', 'android'}.contains(arguments.first)) {
    stderr.writeln(
      '用法：dart run Tests/Inspection/run_websocket.dart <ios|android> <设备ID> [设备访问本机的地址]',
    );
    exitCode = 64;
    return;
  }

  final platform = arguments[0];
  final device = arguments[1];
  final host = arguments.length == 3
      ? arguments[2]
      : platform == 'android'
      ? '10.0.2.2'
      : '127.0.0.1';
  final bindAddress = arguments.length == 3
      ? InternetAddress.tryParse(host)
      : InternetAddress.loopbackIPv4;
  if (bindAddress?.type != InternetAddressType.IPv4) {
    stderr.writeln('请提供电脑上可用的 IPv4 地址。');
    exitCode = 64;
    return;
  }
  final appId = platform == 'ios'
      ? 'com.jobs.JobsRNBaseConfigDemo'
      : 'com.jobs.jobsrnbaseconfigdemo';
  final directory = File.fromUri(Platform.script).parent;
  final report = Directory.fromUri(
    directory.uri.resolve(
      '../../build/inspection/websocket-${DateTime.now().millisecondsSinceEpoch}/',
    ),
  );
  await report.create(recursive: true);
  final transcript = File.fromUri(report.uri.resolve('websocket.log'));
  final connections = <WebSocket>{};
  final server = await HttpServer.bind(bindAddress, 0);
  final subscription = server.listen((request) async {
    if (!WebSocketTransformer.isUpgradeRequest(request)) {
      await (request.response..statusCode = HttpStatus.badRequest).close();
      return;
    }
    final socket = await WebSocketTransformer.upgrade(request);
    connections.add(socket);
    socket.listen(
      (message) {
        transcript.writeAsStringSync(
          'App → 服务器：$message\n',
          mode: FileMode.append,
        );
        if (message == 'Hello WebSocket') {
          socket.add('Hello from RN inspection');
          transcript.writeAsStringSync(
            '服务器 → App：Hello from RN inspection\n',
            mode: FileMode.append,
          );
        }
      },
      onDone: () => connections.remove(socket),
      onError: (Object error) {
        transcript.writeAsStringSync(
          'WebSocket 错误：$error\n',
          mode: FileMode.append,
        );
        connections.remove(socket);
      },
    );
  });

  try {
    final result = await Process.start(
      'maestro',
      [
        '--device',
        device,
        'test',
        '--format',
        'junit',
        '--output',
        'result.xml',
        '--debug-output',
        '.',
        '--test-output-dir',
        '.',
        '-e',
        'APP_ID=$appId',
        '-e',
        'WS_ENDPOINT=${Uri(scheme: 'ws', host: host, port: server.port)}',
        directory.uri.resolve('websocket.yaml').toFilePath(),
      ],
      workingDirectory: report.path,
      mode: ProcessStartMode.inheritStdio,
    );
    exitCode = await result.exitCode;
    if (exitCode == 0 &&
        (!transcript.existsSync() ||
            !transcript.readAsStringSync().contains(
              'App → 服务器：Hello WebSocket',
            ))) {
      stderr.writeln('界面流程结束，但服务端未记录 App 发送的消息。');
      exitCode = 1;
    }
  } on ProcessException catch (error) {
    stderr.writeln('无法启动 Maestro：${error.message}');
    exitCode = 1;
  } finally {
    for (final connection in connections.toList()) {
      unawaited(connection.close());
    }
    await subscription.cancel();
    await server.close(force: true);
    stdout.writeln('巡检目录：${report.path}');
  }
}
