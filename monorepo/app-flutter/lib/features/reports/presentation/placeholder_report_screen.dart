import 'package:flutter/material.dart';

/// Placeholder for daily entry — extend with full forms + offline [SyncQueueService].
class PlaceholderReportScreen extends StatelessWidget {
  const PlaceholderReportScreen({
    super.key,
    required this.title,
    required this.apiPath,
  });

  final String title;
  final String apiPath;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Text(
            '$title\n\nAPI: $apiPath\n\nपूर्ण फॉर्म यहाँ जोड़ें। ऑफ़लाइन सेव हेतु सिंक कतार उपयोग करें।',
            textAlign: TextAlign.center,
            style: Theme.of(context).textTheme.bodyLarge,
          ),
        ),
      ),
    );
  }
}
