// Brand typefaces.
//
// The primary fonts are CoFo Kak (display) and Coil (body). Both are paid
// fonts that need an app licence, and their files are not in the app yet, so
// the app uses the brand fallbacks, Oswald Medium and Manrope Medium.
//
// To switch to a primary font:
// 1. Name its licensed .ttf or .otf file after the font's PostScript name.
//    Android finds a font by its file name and iOS by its PostScript name.
// 2. Add the file to src/assets/fonts and android/app/src/main/assets/fonts.
// 3. In ios/, list it under UIAppFonts in Blisscars247/Info.plist and add it
//    to the Blisscars247 target's resources in Xcode.
// 4. Set the name below to the PostScript name.
//
// Each font is a single weight, so text styles don't set fontWeight. On
// Android a fontWeight would make the font look artificially bold.
export const fonts = {
  // Headings, titles, names, prices and large numbers. Fallback for CoFo Kak.
  display: 'Oswald-Medium',
  // All other text. Fallback for Coil.
  body: 'Manrope-Medium',
} as const;
