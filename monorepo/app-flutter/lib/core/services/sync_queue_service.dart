import 'dart:convert';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:hive_flutter/hive_flutter.dart';

import '../constants/app_constants.dart';

/// Offline mutation queue — append JSON payloads; [flush] POSTs when online.
class SyncQueueService {
  SyncQueueService(this._connectivity);

  final Connectivity _connectivity;

  List<Map<String, dynamic>> _read(Box<dynamic> box) {
    final raw = box.get(AppConstants.storageSyncQueue) as String?;
    if (raw == null || raw.isEmpty) return [];
    try {
      final list = jsonDecode(raw) as List<dynamic>;
      return list.map((e) => Map<String, dynamic>.from(e as Map)).toList();
    } catch (_) {
      return [];
    }
  }

  Future<void> enqueue(Map<String, dynamic> item) async {
    final box = Hive.box<dynamic>(AppConstants.hiveBoxName);
    final q = _read(box)..add(item);
    await box.put(AppConstants.storageSyncQueue, jsonEncode(q));
  }

  Future<int> pendingCount() async {
    final box = Hive.box<dynamic>(AppConstants.hiveBoxName);
    return _read(box).length;
  }

  /// Call when connectivity returns — pass a callback that performs the API sync for one item.
  Future<void> flush(Future<bool> Function(Map<String, dynamic> item) sendOne) async {
    final result = await _connectivity.checkConnectivity();
    if (result.contains(ConnectivityResult.none)) return;

    final box = Hive.box<dynamic>(AppConstants.hiveBoxName);
    var q = _read(box);
    final remaining = <Map<String, dynamic>>[];
    for (final item in q) {
      final ok = await sendOne(item);
      if (!ok) remaining.add(item);
    }
    await box.put(AppConstants.storageSyncQueue, jsonEncode(remaining));
  }
}
