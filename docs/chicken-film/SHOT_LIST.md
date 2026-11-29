# The chicken life — shot list for Google Flow

An interactive short film, about 2½ minutes, seen mostly through the eyes of one broiler
chicken, from hatching to a roadside chicken shop at six weeks old. The film plays on its
own. Three times it pauses and the viewer *becomes* the bird in a short first-person
game: making room in the crowd, trying to walk to the door, pushing at the cage door. The
games always fail, as the bird's life does, and the film carries on.

This file is everything needed to generate the clips. The app will play them in order,
add captions, run the games over the paused frames, and track what people do.

---

## 1. Before you generate anything

**Make the characters first** (Flow "ingredients"), then reuse the *same* ingredients in
every clip they appear in. That is what keeps the chick the same chick across 20 clips.

| Ingredient | Description to generate it from |
|---|---|
| **HERO CHICK** | A day-old broiler chick, pale yellow down, slightly damp and fluffy, with **one small brown spot on the top of its head**. Large dark shining eyes, tiny pink beak, delicate pink legs. Realistic proportions, expressive eyes. Make a front view, a side view and a close-up of the face. |
| **HERO BIRD** | The same bird at five weeks: a heavy white broiler chicken, body far too big for its thin legs, small red comb, **the same brown spot on the crown feathers**, the same dark expressive eyes. Make a standing view and a lying-down view. |
| **THE WOMAN** | A woman in her 30s in a dark green raincoat, hair tied back, a kind and tired face, holding a phone. |
| **THE CUSTOMER** | An ordinary friendly man in his 30s, casual clothes, always on his phone. |
| **THE BUTCHER** | A shop butcher in his 40s, sleeves rolled up, a stained apron, tired and matter-of-fact, never cruel: this is his job. |

Optional location references help too: the **hatchery** (white light, steel trays and
belts), the **shed** (long, low, warm lamps, thousands of birds on wood shavings), the
**truck** (plastic crates stacked ten high), the **shop** (a small roadside chicken shop:
red sign, striped awning, steel counter, wooden chopping block, a wire cage of live birds
at the front).

**Style line — paste at the start of every clip prompt:**

> Cinematic 3D animated feature film, realistic animal proportions, soft painterly
> lighting, shallow depth of field, gentle film grain, emotionally expressive eyes. No
> text, no logos, no music. Natural ambient sound only. No blood or gore: where an
> animal is killed, it happens out of frame, behind someone's back, or on a cut to black.

**Format**

- 8-second clips, **16:9**, 720p is enough (1080p if Flow offers it). Keep sound on.
- **Keep the main action in the centre third of the frame.** On phones the app crops
  16:9 to portrait, so anything at the edges is lost.
- No speech is needed. Captions come from the app. Clip 5C has an optional spoken line.
- Where one clip continues the last (marked "continues"), start it from the previous
  clip's last frame if Flow lets you (frames-to-video / extend), so the cut is seamless.

**Naming:** save each clip as its ID, e.g. `1A.mp4`, `2D.mp4`, into
`public/film/chicken/`. Until a clip exists the player shows, in this order:

1. a **still image** with the same ID (`2C.jpg`, `.png` or `.webp`), slowly pushed in for
   6 seconds, or
2. a drawn **placeholder** of the scene.

Stills are quick to make in Flow (or any image model) from the same prompt and
ingredients, so a good first pass is **one still per clip**: the whole film then reads as
real images straight away, and you replace stills with video one by one.

**Show the real conditions.** Broiler chickens are not kept in cages: they live on the
floor of long sheds, tens of thousands to a shed, packed tighter as they grow until no
floor is visible. Every shed shot should make that density obvious. (Caged hens are the
egg industry, a different life.) The hero should be a believable, real-looking chick and
bird: photorealistic is fine if you prefer it to the animated look; just pick one and use
it for every clip.

**Generate these first** to judge the look before doing the rest:
the four ingredients, then **1B, 1C, 2C, 2D**.

---

## 2. The clips

POV = the camera is the hero's eyes: low, close to the ground, slightly unsteady, with
the hero's beak sometimes just visible at the bottom of the frame.

### Moment 1 — Day 1 · The hatchery

| ID | Plays | Shot | Prompt (after the style line) | Sound | Caption |
|---|---|---|---|---|---|
| **1A** | auto | POV | From inside an egg: darkness, then thin cracks of hard white light. The shell breaks open and the view floods with blinding fluorescent light and blurry steel shapes. | Muffled machine hum, tapping, then loud and harsh. | An egg in a machine, one of a hundred thousand. |
| **1B** | auto | close, 3rd person | HERO CHICK, still damp, blinking on a steel tray among hundreds of other chicks. The tray slides out of a tall incubator rack under cold white light. Slow push-in on the hero's eyes. | Machines, a chorus of peeping. | No mother turns me. A machine does. |
| **1C** | auto | POV | The chick turns its head, looking around: endless steel trays and moving conveyor belts, thousands of chicks peeping, a gloved hand passing overhead. No hen anywhere. | Overwhelming peeping, conveyor clatter. | I call for my mother. There is no mother here. There never was. |
| **1D** | auto, continues | POV | Gloved hands scoop the chick gently into a cardboard box with a hundred other chicks; the lid's shadow falls; the box is lifted onto a stack. | Rustling, peeping, a truck door. | A hand. A box. A truck. |

### Moment 2 — Day 3 to Week 4 · The shed

| ID | Plays | Shot | Prompt | Sound | Caption |
|---|---|---|---|---|---|
| **2A** | auto | low wide | A vast, long, low shed lit by warm orange heat lamps. Thousands of yellow chicks spread over clean wood shavings; HERO CHICK in the foreground, running a few steps, pecking. | Soft peeping, ventilation fans. | The shed is huge and warm. The lights almost never go off. |
| **2B** | auto | locked low camera | Time-lapse from chick height: the same shed floor fills up as the birds grow from yellow chicks into large white birds, bodies closing in until no floor is visible. The lights stay on. | Peeping deepens into clucking, fans. | I eat. I grow. I was bred to grow. |
| 🎮 **GAME: crowd** | played | | **Make room.** Over 2B's last frame: white bodies press in from both sides; the viewer pecks left or right to push them back; they keep coming. *2B should end on a first-person view, low among the birds.* | | |
| **2C** | auto | POV | HERO BIRD's view down the length of the shed: a sea of white birds packed tight, and far away at the very end, a small closed door with daylight around its edges. The view rises and falls with heavy breathing. | Heavy breathing, fans, a dense murmur of birds. | I'm four weeks old. Still a baby. The door is at the far end. |
| 🎮 **GAME: walk** | played | | **Walk to the door.** Over 2C's last frame: each tap is a step (the view lurches forward), legs tire, the view drops when they give way. *2C should end on a steady first-person view of the far door.* | | |
| **2D** | auto, continues | POV | A few wobbling steps forward between white bodies, the view heaving; the legs give way and the view sinks down into damp wood shavings. The door is no closer. | Strained breathing, the thump of sitting down. | I sink into the wet litter. The door is no closer. |

### Moment 3 — Day 38 · The bird next to me

| ID | Plays | Shot | Prompt | Sound | Caption |
|---|---|---|---|---|---|
| **3A** | auto | close, 3rd person | HERO BIRD lying down in dim warm light, breathing fast. Beside it lies another white bird, completely still, eyes closed, peaceful. Other birds around, all lying down. | Fast breathing, fans, quiet. | My heart works too hard. The bird next to me stopped moving yesterday. |
| **3B** | auto | close | HERO BIRD gently nudges the still bird with its beak, twice. She doesn't move. The hero settles down against her side and closes its eyes. | Soft rustle, breathing slows. | I nudge her. She doesn't move. No one has come. |

### Moment 4 — Day 42 · Night

| ID | Plays | Shot | Prompt | Sound | Caption |
|---|---|---|---|---|---|
| **4A** | auto | POV | The shed lights dim to blue. Big doors at the end slide open; headlights; dark silhouettes of workers walk in. The birds shuffle away from them in a slow wave. | Engine idling, indistinct voices, wings flapping. | At night, the doors open. |
| **4B** | auto | POV | The view lurches forward but white bodies block every way. Gloved hands reach in close; the whole view swings upside down and spins, then cuts to darkness. Nothing graphic. | Flapping, a startled squawk, then muffled. | I try to run. I was never built to run. |
| **4C** | auto | POV | Inside a plastic crate: slots of light, other birds pressed close. Crates stacked high on a truck pull out into the night; streetlights stream past through the slots. | Engine, cold wind, crates rattling. | Crates stacked ten high. The truck starts. |

### Moment 5 — Morning · The shop

Clips **5C** and **5D** are only shown in the "encounter" variant of the A/B test. Without
them the film goes 5A → 5B → cage game → 5E.

| ID | Plays | Shot | Prompt | Sound | Caption |
|---|---|---|---|---|---|
| **5A** | auto | POV through crate slot | Morning. The truck stops on a busy street outside a small roadside chicken shop: red sign, striped awning, a steel counter and a wooden chopping block inside, a wire cage at the shop front. Men pull crates off the truck. | Traffic, horns, crates scraping, birds. | The truck stops at a chicken shop on a busy street. |
| **5B** | auto, hard | POV | The crate opens. A hand grabs the hero's legs; the whole view flips upside down and swings (wings flapping at the edges of frame); the street rushes past upside down; the hero is pushed into the wire cage at the shop front, packed with other white birds. | Flapping, a squawk, the cage door clanging. | A hand grabs my legs. Upside down. Into a cage by the road. |
| 🎮 **GAME: cage** | played | | **Push the cage door.** The app draws the wire right in front of the bird's eyes; each push bulges it and rattles the latch, each one weaker. *5B should end inside the cage, looking out through the wire at the counter.* | | |
| **5C** | auto | from inside the cage | THE WOMAN, walking past on the pavement, stops at the cage. She crouches, eyes wet, and pushes a small bottle cap of water through the wire towards the birds. Her lips say "I'm so sorry." | Street, her quiet voice (optional). | A woman stops at the cage. She pushes water through the wire. "I'm so sorry." |
| **5D** | auto | from inside the cage | THE CUSTOMER at the counter, talking on his phone, glances at the cage and points at it: one kilo. THE BUTCHER nods and walks towards the cage. | Street, his phone chatter, butcher's footsteps. | A man at the counter orders a kilo. He points at our cage. |

| **5E** | auto | POV inside the cage | The hero pushes into the back corner between packed bodies; there is no room, the wire is right there. THE BUTCHER's hand comes through the cage door and pulls out the bird right beside the hero by the legs. | Panicked flapping, wire rattling. | I push to the back. There is no back. The hand takes the bird beside me. |

### Moment 6 — The counter

| ID | Plays | Shot | Prompt | Sound | Caption |
|---|---|---|---|---|---|
| **6A** | auto, hard | POV through the wire | Behind the counter THE BUTCHER holds the bird upside down by her legs; she struggles, wings beating. He turns to the chopping block and lifts a knife; **the stroke itself is out of frame or hidden by his back**. Feathers drift down. A metal drum behind the counter rattles with frantic flapping, then goes still. He reaches into the cage again. Show the reaction of the birds in the cage pressing away, not the wound. | Wings beating, a dull knock on wood, the drum rattling then silence, street noise carrying on as normal. | Behind the counter, she fights. Then she stops. I watch it happen again, and again. |
| **6B** | auto, hard | POV through the wire | The hero calls out; the view shakes. THE CUSTOMER keeps scrolling his phone. THE BUTCHER wipes the knife on a cloth and comes back towards the cage. | One bird's call, street noise, the cage door. | I call out. The man at the counter checks his phone. |
| **6C** | auto, hard | POV | The hand comes for the hero. The view flips upside down: the street, the customer's shoes, the counter edge, the wooden block coming closer, the glint of the raised blade. **Cut to black on the moment**: no blood, no wound. Total silence after the cut. | Wings, the butcher's breathing, then sudden silence. | Then the hand comes for me. |

After 6C the app shows, on black: *"My whole life was forty-two days long." — "A chicken
can live eight years."*, then wakes the viewer into the gate scene.

---

## 3. How the player uses the clips (for reference)

- Clips play back to back; captions fade in over the lower third.
- Before a **GAME**, the last second of the previous clip slows to a near-freeze, and the
  game plays over that frame by moving the "camera" and drawing what is right in front of
  the bird's eyes (feathers, wire). No extra clips are needed for the games; just make the
  clip before each one end on the view described in its row.
- Everything else (calling for her mother, nudging, running, calling out) is in the
  video itself: the viewer watches it happen.
- The viewer can play the film at 1×, 1.5× or 2×.
- 20 clips × 8 s ≈ 2½ minutes. At 720p that is roughly 40–70 MB in total, streamed one
  clip ahead, so only the next few seconds are ever waiting to load.
