import 'package:go_router/go_router.dart';

import '../../features/auth/presentation/login_screen.dart';
import '../../features/home/presentation/home_screen.dart';
import '../../features/reports/presentation/placeholder_report_screen.dart';
import '../constants/app_constants.dart';

final appRouter = GoRouter(
  initialLocation: AppConstants.routeHome,
  routes: [
    GoRoute(
      path: AppConstants.routeLogin,
      builder: (context, state) => const LoginScreen(),
    ),
    GoRoute(
      path: AppConstants.routeHome,
      builder: (context, state) => const HomeScreen(),
    ),
    GoRoute(
      path: '/report/attendance',
      builder: (context, state) => const PlaceholderReportScreen(
        title: 'स्टाफ उपस्थिति',
        apiPath: '/reports/attendance',
      ),
    ),
    GoRoute(
      path: '/report/vehicle-work',
      builder: (context, state) => const PlaceholderReportScreen(
        title: 'वाहन कार्य',
        apiPath: '/reports/vehicle-work',
      ),
    ),
    GoRoute(
      path: '/report/machine-work',
      builder: (context, state) => const PlaceholderReportScreen(
        title: 'मशीन कार्य',
        apiPath: '/reports/machine-work',
      ),
    ),
    GoRoute(
      path: '/report/mines-daily',
      builder: (context, state) => const PlaceholderReportScreen(
        title: 'खान दैनिक',
        apiPath: '/reports/mines-daily',
      ),
    ),
    GoRoute(
      path: '/report/crusher-site',
      builder: (context, state) => const PlaceholderReportScreen(
        title: 'क्रशर साइट',
        apiPath: '/reports/crusher-site',
      ),
    ),
    GoRoute(
      path: '/report/diesel-tanker',
      builder: (context, state) => const PlaceholderReportScreen(
        title: 'डीजल टैंकर',
        apiPath: '/reports/diesel-tanker',
      ),
    ),
    GoRoute(
      path: '/report/maintenance',
      builder: (context, state) => const PlaceholderReportScreen(
        title: 'मेंटेनेंस',
        apiPath: '/reports/maintenance',
      ),
    ),
  ],
);
