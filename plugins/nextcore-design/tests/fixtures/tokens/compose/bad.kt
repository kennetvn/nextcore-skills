package com.example.ui.theme

import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.ui.graphics.Color

val BrandYellow = Color(0xFFFACC15)
val LightSurface = Color(0xFFFFFFFF)
val PaleSurface = Color(0xFFF5F5F5)
val DarkPrimary = Color(0xFF93C5FD)
val DarkSurface = Color(0xFF121212)

private val LightColorScheme = lightColorScheme(
    primary = BrandYellow,
    onPrimary = Color.White,
    surface = LightSurface,
    onSurface = Color(0xFF111111),
    surfaceVariant = PaleSurface,
)

private val DarkColorScheme = darkColorScheme(
    primary = DarkPrimary,
    onPrimary = Color(0xFF0F172A),
    surface = DarkSurface,
    onSurface = Color(0xFFF2F2F2),
)

// dynamic scheme is skipped and counted
fun pickDynamic(ctx: Any) = dynamicDarkColorScheme(ctx)
