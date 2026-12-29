# Fibfloor

A short trap platformer: guide a little lamp creature to the hatch across a thousand
night-time levels, across twenty worlds, that play tricks on you.
Fireflies hidden in the levels unlock new lamps.

## Play
Open `index.html` in a browser.

- Move: arrows or A/D
- Jump: Space, W or up arrow
- Retry: R, pause: P or Esc
- Sound, music and vibration are in Settings
- Testing: add `?unlock` to the web address to open every level
- Phones get on-screen buttons

## Test
Check that every room can still be beaten:

    node tests/solve.js index.html

## Android app
Build `android/Fibfloor.apk` (needs JDK 17, `platforms;android-36` and `build-tools;36.0.0`):

    ./android/build.sh

For Google Play, build the signed `android/Fibfloor.aab` (also needs `bundletool`):

    ./android/bundle.sh

Fonts in `android/fonts` are Lilita One and Fredoka from Google Fonts, used under the
[SIL Open Font License](https://openfontlicense.org).

Store graphics and listing text are in `store/`; the privacy policy is `privacy.html`.
