# Fibfloor

A short trap platformer: guide a little lamp creature to the hatch across a thousand
night-time rooms, across twenty worlds, that play tricks on you.

## Play
Open `index.html` in a browser.

- Move: arrows or A/D
- Jump: Space, W or up arrow
- Retry: R, pause: P or Esc, mute: M
- Phones get on-screen buttons

## Test
Check that every room can still be beaten:

    node tests/solve.js index.html

## Android app
Build `android/Fibfloor.apk` (needs JDK 17, `platforms;android-36` and `build-tools;36.0.0`):

    ./android/build.sh

Fonts in `android/fonts` are Lilita One and Fredoka from Google Fonts, used under the
[SIL Open Font License](https://openfontlicense.org).
