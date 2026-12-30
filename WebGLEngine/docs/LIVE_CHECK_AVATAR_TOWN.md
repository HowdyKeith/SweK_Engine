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

If you have made that folder from an earlier bundle, run this in `C:\SweK_src\avatar-town` in place of the two above:

```bash
git pull C:/SweK_src/v4953a/WebGLEngine/swek-avatar-town-branch.bundle claude/epic-newton-sl3dk7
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
- [ ] The quick way, with an Android phone and no graphics card: press **My room**, then **Tap the corners with my phone**, and open the code in Chrome on the phone. It warns that the connection is not private: press **Advanced**, then **Proceed**. Never tried on a real phone: note anything that differs from here on.
- [ ] Press **Start** and let it use the camera. Aim at bare floor, moving the phone a little; when a ring lies on the floor, tap. Then tap each corner of the room where the walls meet the floor, in order, and the first one again. A corner behind furniture: aim at where it must be.
- [ ] Aim at the line where a wall meets the ceiling, and tap. Add a door, a window and a table. The lines lie on the real things.
- [ ] Press **Finish**. The plan's lengths are right to a few centimetres: measure one wall. Press **Send it to my computer**: the room stands in your house, and you can walk in by the door.
- [ ] More than one room, with the phone: do not press Finish but **Next room**, walk through the door with the camera still up, and tap the next room's corners. In the town both rooms stand at their door, back to back, and you can walk through.
- [ ] A room from another day: tap its door too. It goes to a door of the house by itself. If it is the wrong one, press **Put this room at a door** till it is right.
- [ ] Real colours with the phone: when the furniture is done, press **Real colours** and look slowly at each wall from the middle of the room. The share of the walls taken goes up. After Finish the pictures are shown; if they are upside down, press the button that says so before you send. (The button is only there when the browser lends the camera's picture.)
- [ ] Real colours by hand: in the town, open **Real colours from photos**, choose a wall, open a photo of it, drag the four points to its corners, and press **Lay it on**.
- [ ] Furniture: open **Furniture**, choose a piece and say what it is (sofa, bed, chair, shelves, TV, lamp). It gets that shape. If its front looks the wrong way, press **Turn its front**. **Add a piece where I stand** adds one.
- [ ] Photograph the sofa from the front, choose its front under **Real colours from photos**, and lay the photo on: its seat, arms and back have its real colours.
- [ ] With a Quest headset, on the same network: press **My room**, then **Scan with my Quest headset**. Type the address it shows into the headset's browser. Press **Advanced**, then **Proceed**, and type the six-digit number. Never tried on a real headset: note anything that differs from here on.
- [ ] Press **Start** and allow spatial data. Lines lie on your walls, doors and furniture. If the headset does not know the room yet, it asks you to scan it first. Stand inside the room and pinch, or pull the trigger. Walk into the next room and pinch there too, if the headset knows it, or pinch again in the same room to finish.
- [ ] Look at the plan the page then shows: the lengths are right, and doors, windows, tables and couches are where they are. Press **Send it to my computer**: the room stands in your house.
- [ ] If the panel then offers **Show the shape as scanned**, press it: the room now has the rough shape of your real furniture. Press **Show the plain room again** to go back.
- [ ] Still in the headset: press **A fly on my real walls (Quest)** on the computer and type the address it shows. Press **Start**. You see your own room, and a fly as long as a cat on your real walls.
- [ ] Its feet are on the wall, not in it or off it. Behind your couch or table it cannot be seen. Its buzz comes from where it is.
- [ ] Creep up on it, then swat at it: it flees the swat. Point at a wall or your table and pinch: a ring shows there and it flies to it.
- [ ] Hold the headset's button to look ahead anew. After a moment the fly is on your walls again.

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
- [ ] **Fly against fly in Doom**: two flies look for each other, shoot, and the score is in the lower corners. The other fly is our own fly, with wings and its gun, not Doom's marine: look at it standing, flying, on a ceiling and dead. **Flies' cup in Doom** is the same with four of them, a table after each match, and the next match in another level.
- [ ] With a room of yours in **My room**, tick **Quake and Doom in my scanned room** and press **Fly against fly in Doom** again: the room is yours, simpler than in Quake. Tables are blocks, and the colours are a dozen of yours. Note whether you recognise it.
- [ ] In **Fly against fly in Doom** press **Fight the fly yourself**: the game fills the page and you are the first fly. W A S D go, the left and right arrows turn, and the mouse aims after a click, the left button shoots, 1 to 7 change the gun. **Back to the town** gives the fly its place back. A game controller should do too: left stick to go, right stick to turn, right trigger to shoot. No real controller was ever tried, so note which one you have and what it does.
- [ ] **Flies that get better in Doom**: as in section 9, with a line of its own. Leave it running and note after an hour how many generations it says.
- [ ] If you have a Doom of your own (DOOM.WAD or DOOM2.WAD in the same folder), try both again: only the free levels were tried here.

## 7. A fly in Quake
Needs: WebQuake (github.com/Triang3l/WebQuake): put what is in its `Client` folder into `.swek\quake` inside your user folder, and an `id1` folder beside it, from your own Quake or from LibreQuake, which is free.
- [ ] Press **Big screen**, then **Fly in Quake**. The status bar has a fly's head.
- [ ] It shoots at what moves, flies across rooms, and walks on walls and ceilings while the view turns with it.
- [ ] It remembers the level: watch it leave a room it has seen for one it has not. Stop it and start it again: it still knows where it has been.
- [ ] **Play it yourself**: the game fills the page. Click it to hold the mouse; Esc lets go. Then **Back to the town**: the fly drives again.
- [ ] Try your own Quake. This has been tested with LibreQuake only.
- [ ] Beside a pool the fly stands still and does not start again and again: water, torches and flickering lights hold still in its eyes, and only there.
- [ ] Ride along, never tried on a real headset or phone: on the computer open **/quake/index.htm** and press **Ride along: headset or phone**. Type the address it shows into a phone or headset on the same network, and accept the warning about the certificate. You see the game your computer plays. On a phone drag to look round, and tap to send the fly there. Leave the computer's page in front.

The game on your real lights, never tried on a real one: yours are the first. Connect your lights first, in the town under "My home" (Home Assistant, Govee, WLED or OpenRGB), and see that the switch there works.

- [ ] With "Fly in Quake" or "Fly in Doom" on the big screen, press "The game on my lights…" in the panel. Your lights are in two lists. Until you choose one, nothing happens to any of them.
- [ ] "Its sense of danger, green to red": choose a light that can change colour. It is green while the fly is alone, goes to yellow and orange as an enemy it can see comes near, and is red when it is hit or jumps. It takes some seconds to go back to green, and does not flicker.
- [ ] "A button in the game turns on and off": choose another light. Press "Play it yourself" and press a button in Quake, or a switch on a wall in Doom. The light goes on, and off with the next one. Quake: `e0m1` or, with your own Quake, the first level has some.
- [ ] Press "Stop the screen". A light of Home Assistant or WLED is as it was before. One of Govee or OpenRGB stays as it is, and the panel says so.
- [ ] Govee only: it follows slowly, a new colour every ten seconds at most, because Govee allows only so many a day.
- [ ] In the voxel world, "A fly lives here" has the same button, for the danger alone. Walk up to the fly: the light goes from green towards red.
- [ ] The first light has more choices: danger, danger with what happens (gold for a kill, blue under water, in a match the colour of who leads), or its health, dimmer as it gets weaker. Try each.
- [ ] A WLED strip as the first light shows on which side the danger is: that part of the strip turns red, the rest stays calm. Its middle is straight ahead of the fly. Note it if left and right are swapped on yours. Stop the screen: the strip has its own effect back.
- [ ] A real switch, of Home Assistant, acts in the game: choose it under "A switch at home". Turn it, and the nearest shut door in Quake or Doom opens. In the voxel world on is day and off is night.

The flies of the voxel world have a life story. It needs nothing but SweK.

- [ ] Open **/index.html?go=living_fly**. The panel says "They have families and grow old", with a tree: round ones are females, square ones males. A day of theirs is a minute. After some minutes one lays an egg, and five minutes later the young one flies about.
- [ ] Pick one in the tree: you read who it is, and you follow it if it is grown up. A large one is larger than the others.
- [ ] Pick one that is not grown up yet (a small one in the tree) and press **Show me**: you stand beside the egg, the grub or the pupa. Grubs crawl to the red fruit and eat; the pupa turns brown, and the young fly comes out of it.
- [ ] **Start the challenge** in the same panel: little food, a spider, or both. Nobody flies in to help, and it gets harder. You see the spider creep up on them and leap. When no more children can come, the panel says how many days and generations they held out, and keeps your best.
- [ ] With SweK on two computers in the house, and A FLY LIVES HERE open on both: **Visit them** in the panel of one. The other shows a card with who comes and a number; both screens show the same number. After **Allow** up to three flies go over, live there for four of their days, and come home by themselves with news. **Call them home** brings them back sooner. NOT TRIED on two computers yet.
- [ ] After about half an hour the first ones die of old age. The line under the tree says how those born here differ from an ordinary fly.
- [ ] Close the page and open it again: the same family is there. Nobody grows old while it is closed. "Start a new family" asks once more before it forgets them.

## 8. Two flies in one game
Needs: step 7 working.
- [ ] **Big screen**, then **Two flies in Quake**. After a few seconds both walk about, and the panel lets you watch the other one.
- [ ] Each sees the other as a fly. They do not shoot each other.
- [ ] **Play the first fly yourself**, and find the other one.

## 9. Flies against each other
Needs: step 7 working. The arenas are best with LibreQuake, whose own arenas were used for the tests.
- [ ] **Big screen**, then **Fly against fly**. Two flies look for each other and fight, and the score stands in the picture's lower corners and on the board under the screen.
- [ ] At five, or after five minutes, it says who won. A few seconds later the next arena begins.
- [ ] **Fight the fly yourself**: you are the first fly. A friend can take the second one, as in step 11.
- [ ] **Flies' cup**: Careful, Bold, Good shot and Restless play each against each. After every match the table fills the big screen, and the best two meet in a final. A cup takes up to twenty minutes.
- [ ] When two flies have not seen each other for a dozen seconds, one is put down in sight of the other. Note whether that looks right.
- [ ] **Flies that get better**: four flies play a cup, the champion plays a plain fly, and the next four are its children. Leave it running, also in another tab, and note after an hour how many generations it says. The picture with the bars comes after each. Untick **As fast as this computer can** and it goes at its own pace.
- [ ] While flies play against each other, open **Best moments** in the panel after some hits. Press one to see it again, then **Show them on the big screen**, then **Save them as a film**. Note whether the replays are smooth, and whether the game got slower: without the tick **Keep the best moments** it should be as before.

## 10. Quake in your own room
Needs: steps 4 and 7 working.
- [ ] With your room in the house, **Big screen** shows a tick, **Quake and Doom in my scanned room**. Tick it and press **Fly in Quake**. The level takes some seconds to make, and the town goes on meanwhile. It is your room, in its colours, with shadow under the tables and in the corners, and you are as small in it as a cat.
- [ ] You can stand on the bed and the table, and walk under the table. Walls stop you. Look for holes, blocks where there is nothing, places that are shut off, and beds or tables that are not flat on top. The blocks are 5 cm; if everything looks coarser, note that.
- [ ] With the tick still set, press **Fly against fly**: they fight in your room.
- [ ] Hang a photo on a wall of a room made from its corners, and press **Fly in Quake** again: the photo is on the level's wall, about as sharp as a television seen close. In Doom it stays a few plain colours.
- [ ] In a room made from its corners, with a window and a lamp in its plan: in Quake the light comes in at the window, the pane shines, the lamp lights what is near it. In Doom the window is a bright niche in the wall and the floor before it is lighter. A scan that is one skin has no windows the town knows of, and keeps its one lamp in the middle.
- [ ] With two or more rooms that stand at a door, the tick says **Quake and Doom in my whole house**. Press **Flies' cup**: the level is all your rooms, and the flies come through the doorways to each other. Look for a doorway they get stuck in. If the panel says a room was left out, note which, and how wide its door is.
- [ ] In **My room** press **Download as a Quake level (.bsp)**. In another Quake, put it in `id1/maps` and type `map myroom`.

- [ ] With a fly's game on the big screen press **The fly's eyes on my TV** and pick your Roku or Chromecast. A Roku without AirPlay needs the free channel Media Assistant, added once. Note how many seconds the TV is behind.
- [ ] The panel says which TV is watching. Switch the TV off with its own remote and see how long the panel takes to notice, and what it says. Then switch off only the television, with the Roku or Chromecast still running: does it notice that?
- [ ] With **Only one TV at a time** ticked choose a second TV: it takes the picture over. Without the tick both have it. **Stop** beside a name stops that one.
- [ ] Go from **Fly in Quake** to **Fly in Doom** with the TV on: it shows a card for a moment and then the next game. Go to another tab: it runs on.

- [ ] Beside that button is **View: the fly's eyes**. Press it: the normal picture, as you would see it from there. Again: a camera on the fly's back. Its legs walk, its head goes where it is about to turn, its little gun flashes when it shoots, and it is darker in a dark room. Again: **from behind it**, with the whole fly in the picture, on walls and ceilings too. The TV shows the same. Is it smooth on the TV? Is the body too dark or too bright? Is the camera behind it calm enough to look at?
- [ ] In all of these the fly's eyes are small in the upper right corner. **Its eyes in the corner** takes them away and brings them back.
- [ ] In a match of two flies (Quake or Doom) press **Both flies**: each has half of the picture, with its eyes under it. Is the game still smooth?
- [ ] Do that with **Fly eyes** on a game's window as well. There is no **from behind it** there: of that game SweK has only its own picture. If friends could see your screen, that stops when you change the view, and you tick it again if you want.
- [ ] A badly hurt fly (under 25 health, in Quake or Doom): "WINGS HURT" comes up on its eyes for a moment. It walks and jumps, on walls and ceilings too, but does not fly until it has 40 again. It is careful then too: it does not shoot, and runs from who hunts it. In Doom it runs out of sight of who hunts it, and goes for a medikit it has seen. Without one it hides for twenty seconds, then looks about.

- [ ] In SweK itself (not the town) choose the demo **A FLY LIVES HERE**. A fly flies about, sits on the ground and on steep sides, and walks. The panel shows what it sees. Creep up on it and run at it: it should be off when you are three to five blocks away, from whichever side, also while it walks.
- [ ] Press **Come along**: does the camera follow it smoothly? Do its legs stand on the ground? It flies through the trees, which are only painted: note whether that bothers you.
- [ ] Press **The fly's eyes on my TV** there too. The **View** button is there too: is the game still smooth with the normal picture on, and from behind it?
- [ ] Its health is in the panel. Run into it: it loses 25. Under 25 it only walks, and runs from you. Leave it alone: it mends while it sits, faster on grass, where it eats, and flies again at 40. Dead, it lies on its back for eight seconds, and then there is another one.
- [ ] There are four flies there now, and a red block of food. Watch for a minute or two: do they gather at it and eat? **Next fly** goes to another one: the picture, the TV and **Come along** go with it. **One more fly** and **One fewer** change how many there are, up to eight.
- [ ] Run at one that sits near others: they should go too, a moment after it. Those far off stay.
- [ ] Press **Make it night**: within a minute or so they all sit and sleep. **Make it day**: they wake one after another. Is the game still smooth with eight?

- [ ] Two computers with SweK in the house (both on this version): in the list of TVs, below the TVs, press **Ask ... for its TVs**. On the other computer a card appears: is the number the same? Press **Allow**. Its TVs that yours cannot reach are now in your list as "Lounge on (that computer)". Send the picture to one. If both reach the same TVs, it says they are in your list already: that is right.
- [ ] On the other computer open the list of TVs and press **Take back** while the picture is on: it should end within a second or two.

## 11. A friend on another computer
Needs: a second computer, first on your own network. For someone further away, open a tunnel on the front page first.
- [ ] Press **Invite friends** and open the link on the other computer. You see each other walk.
- [ ] Start **Two flies in Quake** and tick **Friends in my town can see it**. It is on their big screen.
- [ ] Tick **Friends may play the second fly**. They press **Play the second fly** and play: it walks, turns, jumps and shoots as they say.
- [ ] They press **Back to the town**, or close the page. A moment later the fly drives it again.
- [ ] If the panel gives them no way to play, the two computers have no direct link. Try both on one network. Note it if that does not help.
- [ ] In **My room**, tick **Friends in my town may see my house**. They can walk into it. Untick it: it is gone for them.
- [ ] Show the **Flies' cup** and share it. Your friend's panel has the table, and buttons to cheer: a heart and a number appear by that fly on both sides. Tick **Friends may enter a fly, with a name of theirs**. Your friend sets one under **A fly of your own** and presses **Enter it**; press **Begin a new cup now** and it plays.

## 12. In a headset
Needs: a headset with a browser, such as a Meta Quest 3, and your tunnel open. Open Avatar Town in the headset through that link.
- [ ] Press **Enter VR**. You stand in the town as large as life, and your hands are there.
- [ ] Pinch and hold: a ring shows where you will stand. Let go to go there.
- [ ] Hold up a palm to Ada or Bo for a high five.
- [ ] Go into your own room. Sizes and heights feel right.
- [ ] Look at the big fly on its pedestal from close by. The picture stays smooth.
- [ ] Ride with the fly, never tried on a real headset: in the headset open your tunnel link with **/index.html?go=living_fly** after it. In the fly's panel press **Ride with it in my headset**. You sit behind the fly and it takes you along. If the picture stutters or you feel unwell, take the headset off, and note it.
- [ ] Low before you is a board: what the fly does, its health, how smoothly the picture runs, and buttons. Point at **Its eyes** and pull the trigger, or pinch: it goes dark for a moment, and you look out through its eyes, in grey six-sided lenses. **Lenses**, or the grip, takes the lenses off. The right stick turns you.
- [ ] Point at a spot on the land and pull the trigger: a green spot shows where, and the fly goes there. When its wings are hurt it can only walk that way. Point at the sky and nothing happens.
- [ ] With several flies the board has a sixth button, **Next fly**: it goes dark for a moment and you are with another one.
- [ ] Listen: its wings sound from where it is, and there is wind when it is fast. **Sound** turns both off. Is it too loud, or tiring?
- [ ] Read the board's third line and note it: the pictures a second, and how much of the land. When the headset cannot keep up, the far land goes, then all but the near land. After the ride the panel says it again.
- [ ] With **Calm ride** ticked the horizon never tips, and turns come in a moment of dark. Without it you roll with the fly, upside down too: sit down for that one.
- [ ] Ride with the fly in Quake, never tried on a real headset. Needs the Quake folder of part 7, and the headset on the same network. On the computer open **/quake/index.htm** and press **Ride with it in my headset**: it shows a short address. Type that into the headset's browser, press **Advanced**, then **Proceed**.
- [ ] In the headset press **Ride with it in my headset** once more. You sit close behind the fly in Quake, as tall as the men in there. The board, the lenses and the pointing are those of the voxel world. Does it run smoothly? Note the board's third line.
- [ ] Let the ride in Quake go on until the fly dies or changes level: it is dark for a moment and goes on. **Leave** brings the page back, and the game goes on by itself.

## 13. The fly walks in Skyrim or Fallout
Needs: your own Skyrim, Fallout 3, New Vegas or Fallout 4, in a window or borderless. This has never been tried in any of them: it was made against a made-up world. Use a save you do not mind, in a quiet place outdoors: it walks into water and off ledges.
- [ ] Start the game, load the save, and in Avatar Town press **Big screen**, **Fly eyes**, and choose the game's window. The big screen shows the game as the fly sees it.
- [ ] Tick **The fly jumps at what grows**, choose **Walk about by itself**, press **Let it press keys**, and click in the game within five seconds. The panel says which game it knows.
- [ ] The view turns a little to and fro for some seconds while it finds out how far your mouse turns. Then it walks, stops, turns, and walks on.
- [ ] Open a menu: it lets go of the keys, and a few seconds after you close it, it goes on.
- [ ] Click in another window: nothing is pressed there. That is also how you take the game back.
- [ ] If the view does not turn at all, the game does not hear it. If the game runs as administrator, start SweK as administrator too, and try again. Note what the panel says.

- [ ] New Vegas in the open rebuild: **Big screen**, **Fly in New Vegas**, then **Set up New Vegas**. SweK fetches NVForever (155 MB), checks it, unpacks it into `.swek\nvforever` in your user folder and opens it. Windows may say it does not know the publisher: that is for you to accept or not. NVForever then asks where your game is, and the panel says which folder to choose. Is it the right one?
- [ ] When NVForever shows its main menu, press **Go to Goodsprings**. If it asks for the game again, note that. Its makers ask for version 1.4.0.525 with all add-ons.
- [ ] If the setup does not work: put a release of NVForever (github.com/LootJunkieAzza/NVForever) in that folder by hand and start it once.
- [ ] Then **Big screen**, **Fly in New Vegas**. It starts in a window of its own, in Goodsprings. Press **Choose its window** and pick it, then **Let it press keys**, and click in the game. If it shows too few pictures a second for the fly, the panel says so and how many: note the number.

## 14. The fly flies in Skyrim or Fallout
Needs: Skyrim, Fallout 3, New Vegas or Fallout 4, in a window or borderless, and a save you do not mind. No mod. Never tried in any of them. Outdoors is best: the game's free camera goes through walls.
- [ ] In the game, leave your character somewhere safe, for it stays behind. Open the console (the key left of 1), type `tfc`, press Enter, close the console, and look straight ahead.
- [ ] In Skyrim, if the camera is very fast, type `sucsm 5` in the console as well. A smaller number is slower.
- [ ] In Avatar Town press **Big screen**, **Fly eyes**, and choose the game's window. Tick **The fly jumps at what grows**, choose **Fly about (free camera)**, press **Let it press keys**, and click in the game within five seconds.
- [ ] The view turns to and fro, then up and down, for some seconds. Then it flies: straight stretches with quick turns. The panel says "It flies". If it says "and stays level", note that: it could not tell how far the mouse looks up and down.
- [ ] It turns away from trees, rocks and walls that come near. Note how often it goes through something.
- [ ] It does not go into the ground for long, or up and up.
- [ ] Click in another window to take the game back. Type `tfc` again to be your character.

## Known, not faults
- With the free camera the fly now and then goes through a wall, above all indoors: in Quake with its walls switched off, as a stand-in, it was mostly outside the level within half a minute. Slower, it did better.
- Four of LibreQuake's levels (e1m4, e1m5, e2m4, e2m5) do not load in WebQuake, with or without the fly.
- In Quake the fly dies more often than the first one did, for it now finds its way to where the monsters are. It should hardly ever fall into lava.
- In Skyrim or Fallout it may not find out how far the mouse turns while you swim, for the whole view sways. Start it on land.
- The flies die now and then. They do not see danger coming while they walk: a way to do that was tried, and in ordinary play it never came into use, so it was left out.
- Fallout 1 and 2 are played by clicking on the ground. The fly can watch them, but not walk in them.
- In Skyrim and Fallout the fly only walks, turns and hops. It does not fight, open doors or take things. After ten minutes the keys are taken back; press the button again.
- Nobody on a page without a direct link to yours can play the second fly.
