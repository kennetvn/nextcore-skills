package com.example.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.ui.graphics.Color

val BrandBlue = Color(0xFF1D4ED8)
val BrandBlueDark = Color(0xFF93C5FD)
val LightSurface = Color(0xFFFFFFFF)
val LightInk = Color(0xFF111111)
val DarkSurface = Color(0xFF121212)
val DarkInk = Color(0xFFF2F2F2)

private val LightColorScheme = lightColorScheme(
    primary = BrandBlue,
    onPrimary = Color.White,
    secondary = Color(0xFF0F766E),
    onSecondary = Color.White,
    surface = LightSurface,
    onSurface = LightInk,
)

private val DarkColorScheme = darkColorScheme(
    primary = BrandBlueDark,
    onPrimary = Color(0xFF0F172A),
    secondary = Color(0xFF5EEAD4),
    onSecondary = Color(0xFF042F2E),
    surface = DarkSurface,
    onSurface = DarkInk,
)
