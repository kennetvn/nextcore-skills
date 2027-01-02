import 'package:flutter/material.dart';

final app = MaterialApp(
  theme: ThemeData(
    colorScheme: const ColorScheme(
      brightness: Brightness.light,
      primary: Color(0xFFFACC15),
      onPrimary: Colors.white,
      secondary: Colors.blue,
      onSecondary: Colors.black,
      error: Color(0xFFB91C1C),
      onError: Colors.white,
      surface: Color(0xFFFFFFFF),
      onSurface: Color(0xFF111111),
      surfaceContainerHighest: Color(0xFFF5F5F5),
    ),
  ),
  darkTheme: ThemeData(
    brightness: Brightness.dark,
    colorScheme: const ColorScheme(
      brightness: Brightness.dark,
      primary: Color(0xFF60A5FA),
      onPrimary: Color(0xFF0F172A),
      secondary: Colors.lightBlue,
      onSecondary: Colors.black,
      error: Color(0xFFFCA5A5),
      onError: Color(0xFF450A0A),
      surface: Color(0xFF121212),
      onSurface: Color(0xFFF2F2F2),
    ),
  ),
);

final seeded = ColorScheme.fromSeed(seedColor: Colors.blue);
