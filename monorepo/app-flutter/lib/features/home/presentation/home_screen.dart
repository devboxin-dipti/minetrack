import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:intl/intl.dart';

import '../../../core/constants/app_constants.dart';
import '../../auth/presentation/auth_provider.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  int? _siteId;
  DateTime _day = DateTime.now();
  String _shift = 'day';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final auth = ref.read(authProvider);
      if (!auth.isAuthenticated) {
        context.go(AppConstants.routeLogin);
        return;
      }
      final sites = auth.user?.sites ?? [];
      if (sites.isNotEmpty) {
        setState(() => _siteId = sites.first.id);
      }
    });
  }

  String _formatDay(DateTime d) => DateFormat('dd/MM/yyyy').format(d);

  Future<void> _pickDay() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _day,
      firstDate: DateTime(2020),
      lastDate: DateTime(2100),
      locale: const Locale('hi', 'IN'),
    );
    if (picked != null) setState(() => _day = picked);
  }

  Future<void> _demoUpload() async {
    final picker = ImagePicker();
    await picker.pickImage(source: ImageSource.gallery);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('छवि चयनित — अपलोड API से जोड़ें')),
    );
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);
    final sites = authState.user?.sites ?? [];

    if (!authState.isAuthenticated) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('डैशबोर्ड'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            tooltip: 'लॉग आउट',
            onPressed: () async {
              await ref.read(authProvider.notifier).logout();
              if (context.mounted) context.go(AppConstants.routeLogin);
            },
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            'स्वागत, ${authState.user!.name}',
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: DropdownButtonFormField<int>(
                  value: _siteId,
                  decoration: const InputDecoration(
                    labelText: 'साइट',
                    border: OutlineInputBorder(),
                  ),
                  items: sites
                      .map(
                        (s) => DropdownMenuItem(
                          value: s.id,
                          child: Text(s.name),
                        ),
                      )
                      .toList(),
                  onChanged: (v) => setState(() => _siteId = v),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              OutlinedButton.icon(
                onPressed: _pickDay,
                icon: const Icon(Icons.calendar_today),
                label: Text(_formatDay(_day)),
              ),
              const SizedBox(width: 16),
              ChoiceChip(
                label: const Text('दिन'),
                selected: _shift == 'day',
                onSelected: (_) => setState(() => _shift = 'day'),
              ),
              const SizedBox(width: 8),
              ChoiceChip(
                label: const Text('रात'),
                selected: _shift == 'night',
                onSelected: (_) => setState(() => _shift = 'night'),
              ),
            ],
          ),
          const SizedBox(height: 24),
          Text('दैनिक रिपोर्ट', style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          _tile(context, 'स्टाफ उपस्थिति', '/report/attendance'),
          _tile(context, 'वाहन कार्य', '/report/vehicle-work'),
          _tile(context, 'मशीन कार्य', '/report/machine-work'),
          _tile(context, 'खान दैनिक', '/report/mines-daily'),
          _tile(context, 'क्रशर साइट', '/report/crusher-site'),
          _tile(context, 'डीजल टैंकर', '/report/diesel-tanker'),
          _tile(context, 'मेंटेनेंस', '/report/maintenance'),
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: _demoUpload,
            icon: const Icon(Icons.photo_library_outlined),
            label: const Text('गैलरी / कैमरा (डेमो)'),
          ),
        ],
      ),
    );
  }

  Widget _tile(BuildContext context, String label, String route) {
    return Card(
      child: ListTile(
        title: Text(label),
        trailing: const Icon(Icons.chevron_right),
        onTap: () => context.push(route),
      ),
    );
  }
}
