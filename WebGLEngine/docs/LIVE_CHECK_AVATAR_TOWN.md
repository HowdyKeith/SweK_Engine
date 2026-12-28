# Live check: Avatar Town, your room and the flies

All of this was made and tested without your computer: made-up rooms, a drawn person for the webcam, software graphics, two pages on one machine for two friends. This list is for the real thing.
It goes from what needs nothing extra to what needs the most. Stop wherever you like. For anything that does not work, note the step, the browser, and what the page said.

## 1. Start it beside your own SweK
Your present folder stays as it is. Close the SweK that is running now first, because both use the same address; start your usual one again afterwards.
- [ ] In `C:\SweK_src\v4953a\WebGLEngine`, bring in the branch from the bundle, put it in a folder of its own, and start it from there (the four commands below). Leave that window open; Ctrl+C in it stops it.

```bash
git fetch C:/SweK_src/v4953a/WebGLEngine/swek-avatar-town-branch.bundle claude/epic-newton-sl3dk7:claude/epic-newton-sl3dk7
```

```bash
git worktree add C:/SweK_src/avatar-town claude/epic-newton-sl3dk7
```

```bash
cd /d C:\SweK_src\avatar-town\WebGLEngine
```

```bash
node ai-bridge/server.js
```

- [ ] Open `http://localhost:8787/avatar-town.html`. The town appears. W A S D walk, Q and E turn, Shift runs, C creeps.

## 2. Engines and smooth flight
Needs: loudspeakers.
- [ ] Open `http://localhost:8787/dogfight.html` and tick **engine sound**. You hear each aircraft, and the pitch drops as one goes past.
- [ ] The aircraft move evenly, without small jerks.
- [ ] The same in `http://localhost:8787/bomber.html` and `http://localhost:8787/es-flight6dof.html`.
- [ ] In Avatar Town keep **voices** ticked and press **Town TV** until the car drives by. Its engine changes gear, and fades as it goes away.

## 3. Your avatar copies you
Needs: a webcam, and room to stand where it sees your feet.
- [ ] Press **My moves**, then **Copy me now, with my webcam**. Raise an arm: your avatar raises the one on the same side, as in a mirror. Untick **Like a mirror** and it is the other one.
- [ ] Crouch, turn round, wave. It follows, and its feet stay on the ground.
- [ ] Sit so that your legs are hidden. It says so, stands, and moves only its arms.
- [ ] Press **Record this**, move, **Stop recording**, save it, and play it back.
- [ ] Press **Film with my phone**, point the phone at the code, and send a short film. Your avatar does what is in it.

## 4. Your real room
Needs: a phone. To make a room from a video: recon3d (github.com/jashshah999/recon3d) and an NVIDIA card with 8 GB or more. Without them, **Open a room file** takes a room made elsewhere.
- [ ] Press **My room**, then **Scan with my phone**. Walk slowly round the room for 30 to 90 seconds, in good light, with the floor, corners and every wall in the picture.
- [ ] When it says "Your room is made", press **Bring in scene.obj**, then **Take me there**. It stands upright, at its true size, on its own floor.
- [ ] If it lies on its side or is the wrong size, the panel's turn and size controls put it right, and it is still right after you load the page again.
- [ ] Walls and furniture stop you. **Cut a doorway where I stand** lets you through.
- [ ] A fly sits on a wall. Creep up on it (C), then run at it (Shift): it goes.
- [ ] Download the room, and open the .glb in another program, such as Blender or Windows 3D Viewer.
- [ ] Scan a second room and bring it in beside the first.

## 5. How your room sounds
Needs: step 4 done, loudspeakers, a microphone.
- [ ] Inside the house press **Clap in it**. It sounds like a room.
- [ ] Press **Match my real room: clap test** and clap a few times in your real room. It says how long a sound takes to die away. Clap in it again and compare the two by ear.
- [ ] Press **Ask Ada and Bo in** and talk to one. The voice has the same echo.

## 6. A fly in Doom
Needs: `doom.wasm`, from the releases of github.com/jacobenget/doom.wasm, in the folder `.swek\doom` inside your user folder. The free levels are in it. Your own `DOOM.WAD` or `DOOM2.WAD` beside it is played instead.
- [ ] Press **Big screen**, then **Fly in Doom**. The big screen shows the fly's own eyes, and so does the big fly on its pedestal.
- [ ] Full size, the status bar has a fly's head, and a fly's legs hold the pistol.
- [ ] Watch for a while. It walks, flies, shoots at what moves and walks on the ceilings, where the view turns over. The big fly hangs the same way and beats its wings.
- [ ] Take over, play, and give it back.
- [ ] Try your own DOOM.WAD.

## 7. A fly in Quake
Needs: WebQuake (github.com/Triang3l/WebQuake): put what is in its `Client` folder into `.swek\quake` inside your user folder, and an `id1` folder beside it, from your own Quake or from LibreQuake, which is free.
- [ ] Press **Big screen**, then **Fly in Quake**. The status bar has a fly's head.
- [ ] It shoots at what moves, flies across rooms, and walks on walls and ceilings while the view turns with it.
- [ ] **Play it yourself**: the game fills the page. Click it to hold the mouse; Esc lets go. Then **Back to the town**: the fly drives again.
- [ ] Try your own Quake. This has been tested with LibreQuake only.

## 8. Two flies in one game
Needs: step 7 working.
- [ ] **Big screen**, then **Two flies in Quake**. After a few seconds both walk about, and the panel lets you watch the other one.
- [ ] Each sees the other as a fly. They do not shoot each other.
- [ ] **Play the first fly yourself**, and find the other one.

## 9. A friend on another computer
Needs: a second computer, first on your own network. For someone further away, open a tunnel on the front page first.
- [ ] Press **Invite friends** and open the link on the other computer. You see each other walk.
- [ ] Start **Two flies in Quake** and tick **Friends in my town can see it**. It is on their big screen.
- [ ] Tick **Friends may play the second fly**. They press **Play the second fly** and play: it walks, turns, jumps and shoots as they say.
- [ ] They press **Back to the town**, or close the page. A moment later the fly drives it again.
- [ ] If the panel gives them no way to play, the two computers have no direct link. Try both on one network. Note it if that does not help.
- [ ] In **My room**, tick **Friends in my town may see my house**. They can walk into it. Untick it: it is gone for them.

## 10. In a headset
Needs: a headset with a browser, such as a Meta Quest 3, and your tunnel open. Open Avatar Town in the headset through that link.
- [ ] Press **Enter VR**. You stand in the town as large as life, and your hands are there.
- [ ] Pinch and hold: a ring shows where you will stand. Let go to go there.
- [ ] Hold up a palm to Ada or Bo for a high five.
- [ ] Go into your own room. Sizes and heights feel right.
- [ ] Look at the big fly on its pedestal from close by. The picture stays smooth.

## Known, not faults
- Four of LibreQuake's levels (e1m4, e1m5, e2m4, e2m5) do not load in WebQuake, with or without the fly.
- The flies die now and then. They do not see danger coming while they walk: a way to do that was tried, and in ordinary play it never came into use, so it was left out.
- Nobody on a page without a direct link to yours can play the second fly.
