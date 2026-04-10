import '../domain/auth_entity.dart';

class AuthModel {
  final String token;
  final int id;
  final String email;
  final String name;
  final String role;
  final List<SiteRef> sites;

  const AuthModel({
    required this.token,
    required this.id,
    required this.email,
    required this.name,
    required this.role,
    required this.sites,
  });

  factory AuthModel.fromLoginJson(Map<String, dynamic> json) {
    final u = json['user'] as Map<String, dynamic>;
    final sitesJson = u['sites'] as List<dynamic>? ?? [];
    return AuthModel(
      token: json['token'] as String,
      id: u['id'] as int,
      email: u['email'] as String,
      name: u['name'] as String,
      role: u['role'] as String,
      sites: sitesJson
          .map((e) => SiteRef.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  AuthEntity toEntity() => AuthEntity(
        token: token,
        id: id,
        email: email,
        name: name,
        role: role,
        sites: sites,
      );
}
