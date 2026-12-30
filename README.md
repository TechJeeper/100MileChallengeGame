# 100 Miles or Goose

A free 3D off-road driving game about getting a two horsepower truck to mile 100. It probably will not make it.

**Play:** https://techjeeper.github.io/100MileChallengeGame/

- Five contraptions: a bargain electric mini truck, a mini digger, a tiny tracked dump truck, a magazine-plan trike and a toy supercar
- Seven kinds of trail: town, forest, swamp, rocks, desert, snow and a mountain
- Chase, far, front and driver cameras
- Works on computers, phones and tablets, with keyboard, touch or gamepad
- Installs like an app and works offline
- Seventeen bits of lore to find, and one goose in charge

## Controls

| | |
|---|---|
| Drive | W A S D or arrow keys |
| Send (boost) | Space |
| Honk at geese | H |
| Fix or winch | F |
| Change camera | C |
| Pause | P or Esc |

On a phone, slide your left thumb to steer. A stick is holding the gas pedal for you.

## Running it yourself

There is nothing to build. Serve this folder with any web server and open `index.html`:

```
npx serve .
```

If you change a file, also change the version name (`const V`) in `sw.js`, or people who already played will keep seeing the old copy.

## Credits

- [three.js](https://threejs.org), MIT
- People and geese: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), MIT, see `m/ROCKETBOX_LICENSE.md`
- Ground, skies, rocks, tools and crates: [Poly Haven](https://polyhaven.com), CC0
- Lettering: Barlow and Barlow Condensed, [SIL Open Font License](https://openfontlicense.org)

A fan-made parody. Not made or approved by anyone in the videos that inspired it.
