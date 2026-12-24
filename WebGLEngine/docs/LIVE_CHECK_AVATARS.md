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
- [ ] **Use as my avatar**, then reload `server.html`. It talks and moves.
- [ ] Keep any model that is refused or comes out wrong. It says what to fix next.

## 7. Painting a model, `/paint-model.html`, about 15 minutes
- [ ] **Coloured bands** on one of your own models. The bands join up round it.
- [ ] With OllamaDiffuser or ComfyUI running, paint "weathered bronze with green patina". The four sides agree with each other.
- [ ] Try the change slider low, middle and high. Note the highest that still fits the shape.
- [ ] ComfyUI with a depth ControlNet: try it under **shape held by**. It has to be made for the same kind of checkpoint.
- [ ] Save the four sides, paint over them in any program, load them back.
