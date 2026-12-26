// A working 16-beat example. Replace the parts, the words and the order; keep the shape: a time in, a picture out.
import { film, scene, on, kicksIn, beat as B, part, box, el, find, all, place, camera, keys, text, reveal, sweep, floor, dust, trail, prog, mix, clamp, snap, easeOut, easeIn, easeInOut, spring, decay } from './engine.js'

// Scene times are beats: B(8) is the 8th beat after the drop, on any song. The film runs from the first scene to the last.
film({ music: 'demo.wav', beats: 'beats.json', parts: ['card'], pulse: .011, fade: .7 }, () => {
  // every cut goes through on(): it returns the real kick next to that beat, else the beat itself
  const c0 = on(B(0)), c1 = on(B(2)), c2 = on(B(8)), c3 = on(B(12)), c4 = on(B(16)), end = B(24)

  /* 1 · before the drop: one sentence typed, then a dive into the button */
  scene(B(-4), c0, {}, (r) => {
    const sky = dust(r, 1), say = 'Ship the summer menu to all 12 stores'
    const v = box(`<div style="position:absolute;inset:0;border-radius:26px;background:#141826;box-shadow:0 0 0 1px var(--film-line)"></div><div style="position:absolute;left:40px;top:44px;font-size:40px;letter-spacing:-.02em;white-space:pre"><span></span><i class="caret"></i></div><div style="position:absolute;right:28px;bottom:26px;width:150px;height:62px;border-radius:16px;background:white"></div>`, 1000, 220, 6); r.append(v)
    const line = v.querySelector('span'), a = B(-4)
    return (t) => {
      sky(t, 0); const out = easeInOut(prog(t, a + .9, a + 1.5)), dive = easeIn(prog(t, c0 - .45, c0))
      line.textContent = say.slice(0, Math.floor(prog(t, a + .1, a + 1.35) * say.length))
      camera(v, [mix(mix(260, 500, out), 897, easeOut(prog(t, c0 - .45, c0 - .15))), mix(mix(70, 110, out), 163, easeOut(prog(t, c0 - .45, c0 - .15)))], [960, 540], (mix(2.3, 1.5, out) + (t - a) * .05) * (1 + dive * 30), { rx: mix(24, 8, out) * (1 - dive), ry: mix(-16, -6, out) * (1 - dive) })
    }
  })

  /* 2 · the drop: the name, on white (the dive ended on a white button — same colour, no visible seam) */
  scene(c0, c1, { light: true }, (r) => { const n = text(r, 'Acme Menu', { x: 960, y: 540, size: 200, center: true }); return (t) => { reveal(n, t, c0 - .1, { dur: .3 }); n.style.scale = 1 + (t - c0) * .04 } })

  /* 3 · the real component: it lands, then the camera visits one detail per kick */
  scene(c1, c2, {}, (r) => {
    floor(r); const sky = dust(r, 2), v = part('card', { sharp: 3 }); r.append(v); const shine = sweep(v.root, '20px'), rows = all(v, 'row'), k = kicksIn(c1 + .3, c2 - .8, .2)
    const a = text(r, 'One menu.', { x: 130, y: 400, size: 124 }), b = text(r, 'Every store.', { x: 130, y: 550, size: 124, shine: true })
    return (t) => {
      const go = easeIn(prog(t, c2 - .3, c2)); sky(t, Math.exp(-(t - c1) * 6) + go)
      const [px, py, s, rx, ry] = keys(t, [[c1, [260, 190, 2.6, 30, -40]], [c1, [260, 190, 1.55, 10, -14], .8], [c1 + 1.5, [260, 190, 1.68, 6, 10], 2.2]])
      camera(v, [px, py], [1400, 540], s * (1 + go * 2.5), { rx, ry, o: 1 - prog(t, c2 - .08, c2) })
      rows.forEach((e, i) => { const at = k[i % Math.max(1, k.length)] ?? c1, n = spring(t - at, 260, 20); e.style.opacity = clamp(n * 1.5); e.style.translate = `${(1 - n) * 60}px 0`; e.style.boxShadow = `inset 0 0 0 1.5px rgba(52,211,153,${decay(t, at, 4)})` })
      shine(prog(t, c1 + .5, c1 + 1.3)); reveal(a, t, c1 + .15, { until: c2 - .1 }); reveal(b, t, c1 + .7, { until: c2 - .06 })
    }
  })

  /* 4 · one thing goes out to many, one per kick */
  scene(c2, c3, {}, (r) => {
    const sky = dust(r, 3), world = el('<div style="position:absolute;inset:0;transform-origin:50% 45%"></div>'), names = ['Hanoi', 'Da Lat', 'Hue', 'Saigon'], spots = [[420, 260], [1500, 260], [420, 700], [1500, 700]], wires = spots.map((p) => trail(world, [960, 480], p)), core = box('<div style="position:absolute;inset:0;border-radius:50%;background:#0d101a;box-shadow:0 0 0 2px var(--film-line),0 0 90px var(--film-glow);display:grid;place-items:center;font-size:40px;font-weight:600">Menu</div>', 240, 240)
    const nodes = names.map((n) => { const e = box(`<div style="position:absolute;inset:0;border-radius:20px;background:#141826;box-shadow:0 0 0 1px var(--film-line);display:grid;place-items:center;font-size:34px;font-weight:600">${n}</div>`, 260, 96); world.append(e); return e }); world.append(core); r.append(world) // the whole group keeps drifting, or the picture freezes once everything has landed
    const hits = kicksIn(c2 + .1, c3 - .4, .2), c = text(r, 'Sent on the beat.', { x: 960, y: 950, size: 80, center: true })
    return (t) => {
      const go = easeIn(prog(t, c3 - .3, c3)); sky(t, Math.exp(-(t - c2) * 6) + go); world.style.transform = `scale(${1 + (t - c2) * .035}) rotate(${(t - c2) * .4}deg)`; place(core, 960, 480, snap(prog(t, c2 - .05, c2 + .4)) * (1 + go * 6), { o: 1 - prog(t, c3 - .06, c3) })
      nodes.forEach((e, i) => { const at = hits[i] ?? c2 + .3 + i * .3; wires[i](easeInOut(prog(t, at - .26, at)), easeInOut(prog(t, at - .14, at + .16))); place(e, ...spots[i], Math.max(0, spring(t - at, 300, 18)), { o: 1 - go }) })
      reveal(c, t, c2 + .2, { until: c3 - .1 })
    }
  })

  /* 5 · a light beat between two dark ones, then the end card */
  scene(c3, c4, { light: true }, (r) => { const a = text(r, 'You write one line.', { x: 960, y: 540, size: 130, center: true }); return (t) => { reveal(a, t, c3, { step: .07, until: c4 - .05 }); a.style.scale = 1 + (t - c3) * .03 } })
  scene(c4, end, {}, (r) => { floor(r); const sky = dust(r, 5), n = text(r, 'Acme Menu', { x: 960, y: 500, size: 170, center: true, shine: true }), u = text(r, 'acme.example', { x: 960, y: 660, size: 44, center: true, weight: 400, cls: 'sub' }); return (t) => { sky(t, Math.exp(-(t - c4) * 5)); reveal(n, t, c4, { step: .09 }); reveal(u, t, c4 + .7); n.style.scale = 1 + (t - c4) * .006 } })
})
