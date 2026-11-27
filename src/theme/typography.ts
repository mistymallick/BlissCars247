// Brand typeface: Plus Jakarta Sans, a free font under the SIL Open Font
// License (src/assets/font-licenses), so it needs no paid app licence.
// Headings use the Bold weight and all other text the Medium weight.
//
// To add another weight, such as SemiBold:
// 1. Name its static .ttf file after the font's PostScript name, for example
//    PlusJakartaSans-SemiBold.ttf. Android finds a font by its file name and
//    iOS by its PostScript name.
// 2. Add the file to src/assets/fonts and android/app/src/main/assets/fonts.
// 3. In ios/, list it under UIAppFonts in Blisscars247/Info.plist and add it
//    to the Blisscars247 target's resources in Xcode.
// 4. Add a token below with the PostScript name.
//
// Each token is a single weight, so text styles don't set fontWeight. On
// Android a fontWeight would make the font look artificially bold.
export const fonts = {
  // Headings, titles, names, prices and large numbers.
  display: 'PlusJakartaSans-Bold',
  // All other text.
  body: 'PlusJakartaSans-Medium',
} as const;
