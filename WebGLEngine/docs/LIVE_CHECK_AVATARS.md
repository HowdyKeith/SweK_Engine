# Live check: the avatars

Everything here has been tested with stand-ins: canned AI replies, made-up voices, a drawn hand, software graphics. This list is for a real computer.
Start the bridge as usual, open `http://localhost:8787/server.html`, and tick what works. For anything that does not, note the avatar or page, the browser,
and what the page said.

It is in order of what matters most. Stop wherever you like.

## 1. A real AI, about 10 minutes
- [ ] In the SweK chat, send to **The AI** with a provider you have a key for. The reply shows no tag such as `[warm]`.
- [ ] Send something happy, something sad, something rude. The avatar's feeling fits each reply.
- [ ] Ask it to take a bow or do a dance. The rigged person does it.
- [ ] Click through every avatar with the corner button and send one message to each. Each one reacts or is listed as not doing so.
- [ ] Blobulator GPU stays on its own drawing and does not switch to the ordinary blobulator.

## 2. Voices and mouths, about 5 minutes
- [ ] Unmute, then send a message with the lips button off. The mouth moves with the words.
- [ ] The same with the lips button on. The mouth follows the loudness; the voice starts a little later.
- [ ] StickMan and StickWoman open their mouths.

## 3. Talking out loud, about 5 minutes
- [ ] Press the microphone in the chat and speak. It hears you, answers aloud, then listens again.
- [ ] Press it while it is speaking. It stops and listens to you.
- [ ] It says which ear it is using. With the Whisper server running it should be this computer; without it, the browser's own.
- [ ] Say nothing for ten seconds. It stops by itself.

## 4. Ada and Bo, `/avatar-duet.html`, about 5 minutes
- [ ] Pick an AI for each and let them talk. They take turns and end by themselves.
- [ ] Type to one of them by name while they talk. That one answers next.
- [ ] The same with the microphone. They wait until you have finished.
- [ ] Change who one of them is. It shows in how it talks.

## 5. High five, `/avatar-touch.html`, webcam, about 5 minutes
- [ ] Press **Demo** first to see what it does.
- [ ] Hold up a palm, wait for its hand, push forward. Try ten; count how many land.
- [ ] The same with a fist, and with your other hand. Its hand comes up on the same side of the screen as yours.
- [ ] Wave. It waves back, and does not try to high five.
- [ ] Take your hand away instead. It is left hanging.
- [ ] `/finger-layer.html`: pinch or make a fist to pick things up.

## 6. Rigging your own models, `/rig-avatar.html`, about 10 minutes
- [ ] A model from Trellis, one with its arms held against its body, and one with cartoon proportions. For each: does it wave without tearing?
- [ ] The mouth sits on the face. Move the slider if not, and press **Talk**.
- [ ] **Use as my avatar**, then reload `server.html` and press the corner button until the star. It talks and moves.
- [ ] Keep any model that is refused or comes out wrong. It says what to fix next.

## 7. Painting a model, `/paint-model.html`, about 15 minutes
- [ ] **Coloured bands** on one of your own models. The bands join up round it.
- [ ] With OllamaDiffuser or ComfyUI running, paint "weathered bronze with green patina". The four sides agree with each other.
- [ ] Try the change slider low, middle and high. Note the highest that still fits the shape.
- [ ] ComfyUI with a depth ControlNet: try it under **shape held by**. It has to be made for the same kind of checkpoint.
- [ ] Save the four sides, paint over them in any program, load them back.
- [ ] Pick a ready-made material, such as oak or lava. No image generator is needed. Its pattern runs on round the back and underneath.

## 8. It remembers, and does things, about 5 minutes
- [ ] Press the brain button, give it a name, a character and a voice, and press **Hear it**. It answers in that character.
- [ ] Tell it something about yourself. The chat says what it will remember. Reload the page and ask what it knows.
- [ ] Notice what it chooses to remember. Take out anything you do not want with the cross beside it.
- [ ] Say "open the aquarium", "how did the last tests go" and "look like the pencil one". Each happens.
- [ ] Ask for a test to be run. It asks first, and "yes" out loud is enough.

## 9. It sees you, webcam, about 3 minutes
- [ ] Press the eye button in the chat. It waves. Move to your right: it looks to the right of the screen.
- [ ] Smile. It is glad once, and not over and over. If it never notices, or notices when you are not smiling, say so: the level is a guess.
- [ ] Press it again. The camera light goes off.

## 10. Make My Avatar, `/make-avatar.html`, then Avatar Town, `/avatar-town.html`, about 10 minutes
- [ ] One of your own models, through all five steps. Reload `server.html`: it is in the panel, facing you.
- [ ] In the town you are that avatar. It walks the way it faces, and its feet do not slide badly.
- [ ] Talk to Ada, walk away, come back. She remembers what you said, until the page is reloaded.
- [ ] It draws smoothly. If not, note the graphics card and the size of the window.
- [ ] Walk south to the end of the pier and take the boat out. She rises and falls with the waves you see.
- [ ] Pick **Thunderstorm**. Rain, bolts over the houses, and thunder a moment after each. Note if the storm slows it down.
- [ ] Go through each of the four doors and come back. Press **What is this?** and ask a question about the page.
- [ ] The rain garden's door, west of the fountain, opens with a trained fly walking about. Press **Strike** there: the thunder follows the flash. On a computer with no WebGPU the door says so when you stand at it.
- [ ] Press **Show me round** and listen to the whole tour.
- [ ] Press **Invite friends** and open the link on a phone or second computer. You see each other move, and what you type appears.
- [ ] In the same panel, copy the link for a guest with a brain, open it on another computer and press **A fly**. The fly walks about in your town. Run at it: it jumps. Run past it, three metres off: it stays. Hold **C** and creep up: it lets you. Leave that page in the background for ten minutes: the fly is still there.
- [ ] On the other computer press **A car**. A car drives round the ring road, on the right, and stays on it for ten minutes. Step into the road: it stops, beeps after a few seconds, and then goes round you. Its brake lights come on. Stand near a corner instead: it cannot pass, waits, and goes home after three quarters of a minute.
- [ ] On the other computer press **A fish**, and walk out on the planks over the pond, south-west of the fountain. Stand still: within a few seconds the fish comes and looks at you. Run at it from the street: it darts off and hides at the bottom, most times. The water, the lilies and the fish move smoothly.
- [ ] On the other computer press **A crab**, and walk down to the beach on either side of the pier. Walk up to the crab: it runs sideways to a hole and is gone. Stand still: its eyes come up, and then it does. Move only while it moves and you can get right up to it.
- [ ] Walk to the physics lab's yard, in the block to the north-west. An experiment is running there, larger than you. Turn a knob on the desk with the mouse, press **Next**, and go through a few. Each moves smoothly.
- [ ] Put the **Balloon** up and walk into it. It swings on its string. Do the same with the **Flag** and the **Pile**. A solar system or a hologram takes no notice of you.
- [ ] Press the red button at the pile. The board on the left says what the lab's AI tried, and what it refused and why. Then try it on the **Cloth**, which takes minutes: friends and the fly keep moving meanwhile.
- [ ] Open the **Physics Lab** page, choose an experiment, change it, and press **Open in Avatar Town**. It is in the yard as you left it.
- [ ] With a friend in the town, both stand at the yard. You see the same thing at the same moment, near enough, and either can turn the knobs. Close the page of the one who started it: it goes on for the other.
- [ ] On the computer with the fly, press **Send it to the physics lab**. It flies there and lands by the yard. Set the balloon small, then drag its knob to full at once: the fly jumps. Do it slowly over three seconds: it stays.

## 11. Hardware session, `/hardware-session.html`, about 10 minutes
- [ ] Press start and answer at each of the ten stops. Save the results at the end and send them.

## 12. Town Pinball, `/town-pinball.html`, on Windows with Visual Pinball X, about 10 minutes
- [ ] Press **Download the table** and open the file with Visual Pinball X (`/vpinball.html` installs it). It shows the town: two houses, the fountain, a fly on a flower, and a lit sign.
- [ ] Press **T** before a game. The sign counts to 76 in about half a minute and ends on **ALL GOOD**. If it says how many went wrong, send `swek-town-table-test.txt`, from the folder `user` beside the table.
- [ ] Press **1** and play a ball. The sounds come, the flippers feel right, and nothing looks too dark or too bright. The fly jumps from a slow ball, and a flipper shot can catch it.
- [ ] Press **B**. A brain plays: it sends the ball off by itself, works both flippers and hits the houses and the fountain. Let it play a game or two and note its scores. Press **B** again: the flippers are yours.
- [ ] On `/town-pinball.html` press **Watch a brain play**, then **Sound on**. The ball rolls smoothly, and the cells beside the table light up as it nears the flippers.

## 13. My home, in Avatar Town, with real lamps, about 10 minutes
- [ ] Walk into the open room east of the fountain. With nothing connected its lamps are pretend ones and it says so. Press a few switches, the wheel, the dial.
- [ ] On the computer that runs SweK, open **Connect your own home** in the panel and give it your Home Assistant's address and token, or set Govee up on `/govee.html`. Your own lamps come up on the wall.
- [ ] Press a lamp's switch on the wall. The real one goes on, and then the globe beside it does. Note how long that takes.
- [ ] Drag the brightness and the colour wheel. The lamp follows without lagging far behind, and ends where you let go.
- [ ] Turn a lamp off at its real switch. Within a few seconds it goes dark in the town as well.
- [ ] Read through the list. Nothing is on it that a slip of the finger should not reach: locks and garage doors must be missing, and a freezer or a heater must have a red cover. If something is there that should not be, send its name.
- [ ] Press the star beside the ones you use most. They come first on the wall, also after a reload.
- [ ] With a friend in the town through the link: they see a private home. Tick **Friends in my town may use these too**: they can switch a lamp. Untick it again.

## 14. The camera, and a film on your TV, in Avatar Town, about 10 minutes
- [ ] Press **Camera**. Your avatar holds one, and the panel shows what it sees. Drag to aim it, turn the wheel to zoom, and try **Selfie** and **On its stand**.
- [ ] Press **Film**, walk up to Ada, talk with her, and press **Stop**. Play the film: it moves smoothly, her words are written on it, and you hear the town. Where this computer has a voice of its own you hear her too.
- [ ] Press **Send to a TV**. Your TV is in the list. Choose it: some ask for a PIN the first time. The film plays there, with its sound. If your TV is not in the list, note its make and model: only TVs with AirPlay or Google Cast and Rokus can be reached so far.
- [ ] Press **Save**. Note whether the file ends in `.mp4` or `.webm`, and whether your phone plays it.
- [ ] Press **Film another**, then **Show it live on a TV**. Note how far the TV is behind, and whether the town still draws smoothly. Put another window in front of the browser: the picture on the TV goes on. For a Roku without AirPlay, or several TVs at once, see section 17.
- [ ] Open **Sound and size**, tick **my voice**, and film yourself talking. Your voice is on the film and you do not hear yourself while filming.

## 15. Avatar Town in a Meta Quest 3, with your own hands, about 15 minutes
None of this has met a real headset: it was built against a pretend one.
- [ ] Open your tunnel on the front page, and open Avatar Town in the headset's browser through that link. (A headset lets a page in only over a secure link. On your own network the bridge's own certificate will do: start it with `HTTPS=1`, see `docs/https-and-webgpu.md`.) **Enter VR** is in the bar at the top. The headset may ask whether the page may follow your hands: say yes.
- [ ] Put the controllers down and hold up your hands. They are the rigged ones. Bend each finger, make a fist, point, turn them over: every joint follows, and they are as large as your own.
- [ ] Look round quickly, at the fountain, from the pier and beside the lab. Say if it stutters anywhere, and where. This is what could not be tried at all.
- [ ] Pinch and hold: a ring stands on the ground. Turn your wrist, and the arrow in it turns. Let go, and you are there. Point at a house: it goes red, and you stay.
- [ ] Walk a few steps in your room. You walk in the town too, and not through a wall.
- [ ] Go to the lab's yard, to the desk. Slide a knob with a fingertip. The experiment follows, and your finger rests on the knob and does not sink into it.
- [ ] Go to the open room east of the fountain. Press a lamp's switch with a fingertip, then point at another from a few steps off and pinch. Through the tunnel you count as a friend: on the computer that runs SweK, tick **Friends in my town may use these too** first.
- [ ] Stand before Ada and hold up an open palm. She raises hers. Meet it.
- [ ] With a friend on an ordinary computer in the same town: they see your arms and fingers move. Hold up a palm to a friend who wears a headset as well.
- [ ] Sit down, leave VR and enter again. You are as tall as somebody standing.
- [ ] Pick the controllers up. The left stick walks, the right one turns you, the trigger pinches.
- [ ] Press **Leave VR**, or the headset's own button. The page is as it was.

## 16. The big screen, and a film on a Roku without AirPlay, in Avatar Town, about 15 minutes
None of this has met a real webcam, a real window or a real Roku: they were pretended.
- [ ] Press **Big screen**. You stand before it. Press **My webcam**, and let the browser use it. You see yourself, a red lamp burns, and the panel says that only you see it.
- [ ] Press **A window**, and pick one. Its letters can be read. A tab is offered with its sound; a film from a paid service shows as black.
- [ ] Press **A film** and choose one from your disk. It plays with its sound. Walk to the fountain: it is quieter there.
- [ ] Press **Pinball**. After a few seconds a brain plays the town's own table on the screen, and you hear it. Walk about: the town still draws smoothly. Try it in the headset too.
- [ ] Look down before the screen: the stand has **Stop**, **Pause** and a slider for the sound. Press one. In the headset, press it with a fingertip.
- [ ] With a friend in the same town, on another computer: tick **Friends in my town can see it**. They see it, and hear it if it is a film or a tab with sound. Your own voice goes to them only when you tick that too. Note how sharp it is, how far behind, and whether their panel says that it comes **through SweK**: that is the slow way, a few pictures a second and without sound, and should only be needed on some networks.
- [ ] Press the button in the top bar from the other end of the town. It stops, your webcam's own light goes out, and the friend's screen is dark.
- [ ] Press **Camera**, aim at the screen, and film it, or show it live on a TV.
- [ ] A Roku without AirPlay: on the Roku, open its channel store, search for **Media Assistant** (free, by another developer) and add it. If it cannot be found, say so: whether the store still has it could not be checked from here.
- [ ] Film something in the town, press **Send to a TV**, and choose the Roku. Its channel opens and the film plays with its sound. If the page names a setting on the Roku, change that and try again; if it says the Roku never came for the film, let the engine's port in through this computer's firewall.
- [ ] Choose **More than one TV** and tick two. The film plays on both, and **Stop** ends both.

## 17. Live on a Roku without AirPlay, and on several TVs, in Avatar Town, about 10 minutes
A Roku was only pretended here, by a program that asks for the live picture the way the rules say a player does. The Roku needs the **Media Assistant** channel (section 16), and this computer needs `ffmpeg` for the sound.
- [ ] Press **Camera**, then **Show it live on a TV**, and choose the Roku. The panel says that its channel is opening, and then that it shows the picture some seconds later. Wave at the camera and count: six to ten seconds behind is what it is made for.
- [ ] Leave it on for five minutes. Note whether the picture ever stops to load, and whether the sound still goes with the picture at the end.
- [ ] Press **Stop showing it live**. The Roku goes back to its home page.
- [ ] Press **Show it live on a TV** again, then **More than one TV**, and tick the Roku and a Chromecast or AirPlay TV. Both show it; the Roku is the one that lags. The panel names both.
- [ ] Switch one of them off with its own remote. The panel says that it has stopped, and the other goes on.
- [ ] On another page with a picture, press **LIVE TV** in the gauge dock. The Roku and **More than one TV** are offered there too.

## 18. Town TV, in Avatar Town, about 15 minutes
It was only ever drawn by software here, and sent to a TV that was pretended. How smoothly it runs on a graphics card, and how it looks on a big screen, nobody has seen yet.
- [ ] Press **Town TV**. It fills the window: a camera nobody holds picks its own shots, Ada and Bo walk about and talk, and a fly, a car, a fish and a crab come in with their own brains. Watch for five minutes. Note a shot that shows nothing, or a wall, or one that you would have cut sooner.
- [ ] What they say is written at the bottom, and what each new scene is about at the top. Can you read both from the sofa?
- [ ] Do Ada and Bo walk well, feet on the ground, and pass each other without touching?
- [ ] After three seconds the buttons go away; move the mouse and they are back. **Another shot** gives another shot. Walk off with the keys, and you have the town, with Town TV small beside it.
- [ ] Press **Show it live on a TV** and pick your TV. Then put another window in front of the browser and work on something else for ten minutes: the show goes on, on the TV. Note whether the picture ever stops, and whether the sound still goes with it at the end.
- [ ] Look at the smart home wall when it comes into the picture on the TV: it is bare. On your own page the lamps are still there.
- [ ] Bring a friend in, or a second browser. They are told that you are showing the town on TV.
- [ ] Press **Switch Town TV off**. The guests leave, Ada and Bo walk home, and the TV is free again.

## 19. Live on YouTube or Twitch, in Avatar Town, about 20 minutes
Nothing here has ever reached YouTube or Twitch: a pretended service took the picture. You need your own account and its stream key. The first time, YouTube can take a day to switch streaming on, so ask it for that the day before. Open the town on the computer that runs the engine, or on one in your own network: through a tunnel nobody is offered this.
- [ ] **A try on Twitch that nobody sees.** Press **Camera**, then **Show it to everybody…**, then **Twitch**. Your key is on your Twitch dashboard, under Settings, then Stream; paste it. Tick **Only try it** and press **Try it**. The sign at the top says "A test: nobody sees it". Follow the link to inspector.twitch.tv: your picture is there. Note any fault it names.
- [ ] **YouTube, for you alone.** In YouTube Studio press Create, then Go live, then Stream, and set who can see it to **Private**. Paste its key into the town's form and press **Go live**. The sign says "Calling YouTube…", then "You are live on YouTube". Note how long it takes to show there, how far it is behind, and what YouTube says of the picture and the sound.
- [ ] Put a window of yours on the **Big screen** and film it, then the wall of your smart home. On YouTube the screen shows its own card and the wall is bare; on your own page both are as ever. Stop, tick **What I put on the big screen too**, and go live again: now the window is to be seen and heard there.
- [ ] Bring a friend in, or a second browser, and let them type something. They are told that you are live, and where. You can read what they type; YouTube does not show it.
- [ ] Do the same with **Town TV**, put another window in front of the browser, and leave it for half an hour. Note whether YouTube ever says that the picture comes too slowly.
- [ ] Pull the network cable for a minute. The sign goes back to "Calling YouTube…", and it comes back by itself within a minute and a half of your plugging it in.
- [ ] Press **Stop showing it live**: it ends on YouTube too. If you do not want the key kept on this computer, open the form again and press **Forget it**.

## 20. Ask Ada for your lamps, and see what she remembers, in Avatar Town, about 10 minutes
It was tried with pretend lamps and a stand-in for the AI only.
- [ ] With your own lamps on the wall of "My home" (section 14), walk up to Ada, press Enter and say or type **dim the living room**, with the name of a room of yours. The lamps dim, and she says "Done" only when they have.
- [ ] Try your own words for five or six lamps. Write down every sentence that she took wrongly, or took for talk.
- [ ] Ask her to switch off something that is under a red cover on the wall. She asks first; say **no**, then try again and say **yes**.
- [ ] Tell her something about yourself, with a real AI chosen. Open **What Ada remembers** under the talk: is it there, and is it right? Reload the page and go back to her: she says "Hello again".
- [ ] Take one memory out with its cross. Ask Bo what he knows of you: he knows only what you told him.

## 21. The news on Town TV, about 5 minutes
- [ ] Press **Town TV** and leave it on. After two and a half minutes or a little more, Ada and Bo meet by the big screen and read the news: the newest release, the last test run (run a few tests on `/gates.html` first, or they count the pages instead) and the weather outside.
- [ ] Is the weather yours? The place is guessed from your network. If it is wrong, set your place in the engine and it uses that, without naming it.
- [ ] The next news comes a quarter of an hour later. Live on YouTube or Twitch it names neither your town nor a failed test.

## 22. Talk with a friend by voice in Avatar Town, about 10 minutes
You need a second computer, or a friend. The browser gives a page the microphone only at localhost or over https, so whoever opens your link should use the tunnel link.
- [ ] Press **Invite friends**, open the link on the other computer, and press **Turn microphone on** at the bottom. The other side hears you, and a microphone stands with your name there. Use headphones on one side, or it may whistle.
- [ ] Walk away while you talk: you get softer, and across the town nothing is heard. Turn round: the voice comes from the side where they stand.
- [ ] How long after you speak do they hear it? Straight from computer to computer it should be hardly noticeable; by way of SweK about half a second to a second.
- [ ] Press **Turn microphone off**: the sign goes away and nobody hears you.
- [ ] In the Quest 3: touch the small ball on your left wrist with your other finger. It turns red and friends hear you; touch it again and it is off. Beside Ada or Bo there is one on your right wrist: touch it and talk to them.
- [ ] Is the ball easy to hit, and is it ever pressed by accident?

## 23. The fly eats, and the fly you trained flies, about 10 minutes
- [ ] Open `/fly-day.html` and choose the act where it looks for food. When it lands on the good flower an orange proboscis goes out, and a bar shows how full it is. Does the page stay smooth while it eats?
- [ ] Watch a few landings: the fuller it is, the later it starts and the less it eats. Untick the box for the meal and the act is as it was.
- [ ] In `server.html`, System Tools, **Background Training**: once a better fly is waiting, press **Keep**, then **Use it: watch it in the rain garden**. The garden opens with **Yours, from background training** chosen, and says what is different about it.
- [ ] Fly the same garden with **The newest** too. Yours was trained without the birch in the way: does it still get round it?
