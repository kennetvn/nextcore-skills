import 'package:flutter/material.dart';

final lightTheme = ThemeData(
  colorScheme: const ColorScheme(
    brightness: Brightness.light,
    primary: Color(0xFF1D4ED8),
    onPrimary: Colors.white,
    secondary: Color(0xFF0F766E),
    onSecondary: Colors.white,
    error: Color(0xFFB91C1C),
    onError: Colors.white,
    surface: Color(0xFFFFFFFF),
    onSurface: Color(0xFF111111),
  ),
);

final app = MaterialApp(
  theme: lightTheme,
  darkTheme: ThemeData(
    colorScheme: const ColorScheme(
      brightness: Brightness.dark,
      primary: Color(0xFF93C5FD),
      onPrimary: Color(0xFF0F172A),
      secondary: Color(0xFF5EEAD4),
      onSecondary: Color(0xFF042F2E),
      error: Color(0xFFFCA5A5),
      onError: Color(0xFF450A0A),
      surface: Color(0xFF121212),
      onSurface: Color(0xFFF2F2F2),
    ),
  ),
);

// computed scheme is skipped and counted
final dynamicScheme = ColorScheme.fromSeed(seedColor: Colors.indigo);
