# Zoom transition: push held back while the previous screen settles out

Minimal Expo Router app (SDK 58, react-native-screens 4.31.0) reproducing
[software-mansion/react-native-screens#5571](https://github.com/software-mansion/react-native-screens/issues/5571),
fixed by [#5572](https://github.com/software-mansion/react-native-screens/pull/5572).

![Before / after](docs/before-after.gif)

A grid of cards opens a detail screen with the iOS zoom transition (`Link.AppleZoom` → `Link.AppleZoomTarget`).
The detail screen has a **Close, then reopen after 400 ms** button: it pops the screen (the zoom shrinks back onto
its card) and requests the same screen again 400 ms later. By then the card looks settled, but UIKit's transition
has not completed yet.

The detail screen shows how long the push took to start after it was requested (time to its `transitionStart`):

| Reopen 400 ms after a zoom dismissal | Push starts after |
| --- | --- |
| react-native-screens 4.31.0 | **456 ms** (waits for the dismissal's completion) |
| with the fix | **25 ms** |

Measured on an iPhone 17 Pro simulator (iOS 26.5), Release build.

## Run it

```sh
bun install
npx expo prebuild -p ios
npx expo run:ios --configuration Release
```

**Before:** as is. `react-native-screens` defers every stack update while a transition is in progress.

**After:** apply the fix, then rebuild the native app:

```jsonc
// package.json
"patchedDependencies": {
  "react-native-screens@4.31.0": "patches/react-native-screens@4.31.0.patch"
}
```

```sh
bun install
npx expo run:ios --configuration Release
```

`patches/react-native-screens@4.31.0.patch` contains the same change as the PR.

## Steps

1. Tap a card: the detail screen zooms out of it.
2. Tap **Close, then reopen after 400 ms**.
3. Read the delay on the reopened screen.
