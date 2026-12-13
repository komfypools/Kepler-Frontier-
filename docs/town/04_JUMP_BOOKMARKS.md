# Jump bookmarks — paste into the game

```js
window.KeplerReach.live.camera.navigate({
  positionM: [x, y, z],
  targetM:   [x, y, z],
  durationMs: 1200,
  easing: 'linear'        // 'linear' | 'smooth' | 'cubic-in-out'
});
```

## Legacy neighborhood anchors (pre-clear survey)

### Moon Man's Rx area

```js
await window.KeplerReach.live.camera.navigate({
  positionM: [-190, 110, -680],
  targetM:   [-216.6, 90, -715.5],
  durationMs: 1200,
  easing: 'linear'
});
```

### Sancho's Armory area

```js
await window.KeplerReach.live.camera.navigate({
  positionM: [-195, 55, -710],
  targetM:   [-227.1, 35, -742.9],
  durationMs: 1200,
  easing: 'linear'
});
```

### Whizz area

```js
await window.KeplerReach.live.camera.navigate({
  positionM: [-185, 75, -750],
  targetM:   [-218.8, 52, -791.8],
  durationMs: 1200,
  easing: 'linear'
});
```

### Central settlement overview

```js
await window.KeplerReach.live.camera.navigate({
  positionM: [-217.7, 55, -580.6],
  targetM:   [-220, 40, -740],
  durationMs: 1500,
  easing: 'linear'
});
```

### Coastal shipping / sea-dock neighborhood

```js
await window.KeplerReach.live.camera.navigate({
  positionM: [180, 230, -920],
  targetM:   [219.1, 198.8, -967.7],
  durationMs: 1500,
  easing: 'linear'
});
```

### Orbital neighborhood

```js
await window.KeplerReach.live.camera.navigate({
  positionM: [-180, 220, -1250],
  targetM:   [-240, 180, -1351.6],
  durationMs: 1500,
  easing: 'linear'
});
```

### Railway station-11 area

```js
await window.KeplerReach.live.camera.navigate({
  positionM: [-180, 10, -560],
  targetM:   [-214.6, -32.4, -609.2],
  durationMs: 1500,
  easing: 'linear'
});
```

## Helper

```js
window.havenJump = (pos, target, ms=1200) =>
  window.KeplerReach.live.camera.navigate({
    positionM: pos, targetM: target, durationMs: ms, easing: 'linear'
  });
```
