/// Authenticated session after login.
class SiteRef {
  final int id;
  final String name;
  final String type;

  const SiteRef({required this.id, required this.name, required this.type});

  factory SiteRef.fromJson(Map<String, dynamic> j) => SiteRef(
        id: j['id'] as int,
        name: j['name'] as String,
        type: j['type'] as String,
      );
}

class AuthEntity {
  final String token;
  final int id;
  final String email;
  final String name;
  final String role;
  final List<SiteRef> sites;

  const AuthEntity({
    required this.token,
    required this.id,
    required this.email,
    required this.name,
    required this.role,
    required this.sites,
  });
}
