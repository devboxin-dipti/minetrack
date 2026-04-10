import 'dart:convert';

import 'package:hive_flutter/hive_flutter.dart';

import '../../../core/constants/api_constants.dart';
import '../../../core/constants/app_constants.dart';
import '../../../core/network/api_client.dart';
import '../../../core/utils/logger.dart';
import '../domain/auth_entity.dart';
import 'auth_model.dart';

class AuthRepository {
  AuthRepository(this._apiClient);

  final ApiClient _apiClient;
  final _log = Logger('AuthRepository');

  Box<dynamic> get _box => Hive.box<dynamic>(AppConstants.hiveBoxName);

  Future<AuthEntity> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _apiClient.post<Map<String, dynamic>>(
        ApiConstants.authLogin,
        data: {'email': email, 'password': password},
      );
      final data = response.data!;
      final model = AuthModel.fromLoginJson(data);
      final entity = model.toEntity();
      await _persistSession(entity, data);
      return entity;
    } catch (e, st) {
      _log.error('login failed', e, st);
      rethrow;
    }
  }

  Future<void> _persistSession(AuthEntity entity, Map<String, dynamic> raw) async {
    await _box.put(AppConstants.storageAuthToken, entity.token);
    await _box.put(AppConstants.storageUser, jsonEncode(raw['user']));
  }

  Future<void> logout() async {
    try {
      await _apiClient.post<void>(ApiConstants.authLogout);
    } catch (e, st) {
      _log.error('logout failed', e, st);
    }
    await _box.delete(AppConstants.storageAuthToken);
    await _box.delete(AppConstants.storageUser);
  }

  AuthEntity? readSessionFromStorage() {
    final token = _box.get(AppConstants.storageAuthToken) as String?;
    final userJson = _box.get(AppConstants.storageUser) as String?;
    if (token == null || userJson == null) return null;
    try {
      final map = jsonDecode(userJson) as Map<String, dynamic>;
      return AuthModel.fromLoginJson({'token': token, 'user': map}).toEntity();
    } catch (_) {
      return null;
    }
  }
}
