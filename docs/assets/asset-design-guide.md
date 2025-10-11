# Pipeline Plumber - Asset Design Guide

## Overview

This guide covers asset creation for Pipeline Plumber, including ASCII art templates, pixel art specifications, and animation guidelines. Focus is on DIY creation for MVP with mobile-first design principles.

---

## Art Style Decision

### Option A: ASCII Art (Recommended for MVP)
**Pros**:
- Instant creation (no external tools needed)
- Unique, memorable aesthetic
- Perfect for monospace rendering
- Excellent mobile compatibility
- Very small file size
- Easy to modify and iterate
- Nostalgic developer appeal

**Cons**:
- Limited visual detail
- May not appeal to all audiences

### Option B: Simple Pixel Art
**Pros**:
- More visual polish
- Industry-standard for retro games
- Easier to animate

**Cons**:
- Requires sprite creation tools
- More time investment
- Larger file sizes

### Recommendation
**Start with ASCII, migrate to pixel art later if desired**
- ASCII for MVP to quickly validate gameplay
- Can create "HD mode" with pixel art as post-launch enhancement
- Both can coexist (player can toggle style)

---

## ASCII Art Assets

### Character Dimensions
- **Player**: 3x5 characters (mobile-friendly)
- **Enemies**: 3x3 to 5x5 characters
- **Collectibles**: 2x2 to 3x3 characters
- **Pipes**: 1-width for simple, 3-width for details

### Color Palette (ANSI-style)
Using CSS colors for web rendering:
- **Player**: `#00FF00` (green - like terminal text)
- **Enemies**: `#FF0000` (red)
- **Collectibles**: `#FFFF00` (yellow/gold)
- **Pipes**: `#00FFFF` (cyan)
- **Environment**: `#AAAAAA` (gray)
- **Text/UI**: `#FFFFFF` (white)

---

## ASCII Character Library

### Player Character - "The Plumber"

```
Idle (facing right):
 _O_
 /|\
 / \

Walking Animation (frames):
Frame 1:      Frame 2:      Frame 3:
 _O_           _O_           _O_
 /|\          /|\           /|\
 /> \          / \          / <\

Jumping:
  O
 /|\
 / \

Crouching:
 _O_
/||||\
 / \

Death (optional):
  x
 /|\
 / \
```

### Enemies

```
Bug (Merge Conflict):
 /\
(XX)
 \/

Memory Leak (Dripping):
~~~~
 ||
 \/

Tech Debt (Rusty):
╔══╗
║XX║
╚══╝

Production Fire:
 /^\
|~~~|
 \|/

Broken Build:
 ___
|! !|
|___|
```

### Collectibles (Skills/Tech)

```
Ruby Gem:
 /\
<  >
 \/

JavaScript Logo:
[ JS ]

Docker Container:
┌───┐
│ ≡ │
└───┘

Git Branch:
  |
 ─┼─
  |

Database:
╔═══╗
║ ⚊ ║
╚═══╝

React Component:
< ⚛ >

Cloud:
 ≈≈≈
(   )
 ≈≈≈
```

### Pipes (Environment)

```
Horizontal Pipe:
═══════════

Vertical Pipe:
║
║
║

Corner (top-right):
╗

Corner (top-left):
╔

Corner (bottom-right):
╝

Corner (bottom-left):
╚

T-Junction (down):
╦

T-Junction (up):
╩

Cross Junction:
╬

Broken Pipe (leaking):
═══ · ═══
     ·
```

### UI Elements

```
Health/Lives:
♥ ♥ ♥

Inventory Slot:
┌─────┐
│     │
└─────┘

Menu Button:
┌────────┐
│ START  │
└────────┘

Pause Icon:
║ ║

Progress Bar:
[████░░░░░░] 40%
```

---

## Level Tile Set (ASCII)

### Platform Tiles
```
Solid Ground:
████████

Platform Edge Left:
█▀▀▀▀▀▀▀

Platform Edge Right:
▀▀▀▀▀▀▀█

Floating Platform:
▀▀▀▀▀▀▀

Ladder:
┃   ┃
┃─┼─┃
┃   ┃
```

### Background Elements
```
Server Rack:
┌─┬─┬─┐
├─┼─┼─┤
└─┴─┴─┘

Terminal Screen:
┌─────────┐
│ $ █     │
└─────────┘

Cable Bundle:
≈≈≈≈≈≈≈≈

Warning Sign:
┌───┐
│ ! │
└───┘
```

---

## Level Layouts (ASCII Maps)

### Level 1: Frontend Sewers - Tutorial
```
                                                     [EXIT]
                                                       ║
                                                    ═══╩═══
         (JS)                    (CSS)
          /\                      /\              ┌────────┐
         <  >                    <  >             │  END   │
          \/                      \/              └────────┘
    ═════════════           ═════════════      ═══════════════

         [BUG]                  [BUG]
          /\                     /\
         (XX)                   (XX)
          \/                     \/
    ═════════════           ═════════════

                     ╔═══════════╗
                     ║   PIPE    ║
                     ╚═══════════╝

    ═════════════    ══════════════    ═══════════════


    █████████████████████████████████████████████████
    [START]
      _O_
      /|\
      / \
```

### Level 2: Backend Boilers - Intermediate
```
                                [BOSS: API Gateway]
                                     ┌─────────┐
                                     │  ╔═══╗  │
                                     │  ║ Ω ║  │
                                     │  ╚═══╝  │
                                     └─────────┘
         (Ruby)                    (Node)        ════════
          /\                        /\
         <  >                      <  >         ┌──────┐
          \/                        \/          │Docker│
    ═══════════════           ═════════════     └──────┘
                                                     ║
                                                  ════╩════
         ╔═══ · ═══╗           [FIRE]
         ║    ·    ║            /^\
    ═════╝    ·    ╚═════      |~~~|       ══════════
                                \|/

    ════════════════════════════════════════════════════
    [Checkpoint]
```

---

## Pixel Art Specifications

### If You Decide to Create Pixel Art Later

#### Sprite Dimensions
- **Tile Size**: 16x16 pixels (mobile-friendly)
- **Player Sprite**: 16x24 pixels
- **Enemy Sprites**: 16x16 pixels
- **Collectibles**: 8x8 or 16x16 pixels

#### Color Palette (8-color retro)
```
#000000 - Black (background)
#FFFFFF - White (highlights)
#00FF00 - Green (player, success)
#FF0000 - Red (enemies, danger)
#FFFF00 - Yellow (collectibles)
#00FFFF - Cyan (pipes, water)
#FF00FF - Magenta (special items)
#AAAAAA - Gray (environment)
```

#### Animation Frame Counts
- **Walk Cycle**: 4 frames
- **Jump**: 2 frames (up, down)
- **Idle**: 2 frames (breathing animation)
- **Attack/Interact**: 3 frames

#### Tools for Creation
- **Aseprite** (paid, best option): https://www.aseprite.org/
- **Piskel** (free, browser): https://www.piskelapp.com/
- **LibreSprite** (free, Aseprite fork): https://libresprite.github.io/

#### Pixel Art Grid Template
```
16x16 Grid (each ■ = 1 pixel):

■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■

Example Player (front view):
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ □ □ □ □ □ □ ■ ■ ■ ■ ■
■ ■ ■ ■ □ ■ ■ ■ ■ ■ ■ □ ■ ■ ■ ■
■ ■ ■ □ ■ ■ □ ■ ■ □ ■ ■ □ ■ ■ ■
■ ■ ■ □ ■ ■ ■ ■ ■ ■ ■ ■ □ ■ ■ ■
■ ■ ■ ■ □ ■ ■ ■ ■ ■ ■ □ ■ ■ ■ ■
■ ■ ■ ■ ■ □ □ □ □ □ □ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ □ □ □ □ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ □ □ □ □ □ □ ■ ■ ■ ■ ■
■ ■ ■ ■ □ □ □ □ □ □ □ □ ■ ■ ■ ■
■ ■ ■ ■ □ □ ■ □ □ ■ □ □ ■ ■ ■ ■
■ ■ ■ ■ □ □ ■ □ □ ■ □ □ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ □ ■ ■ □ ■ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ □ □ ■ ■ □ □ ■ ■ ■ ■ ■
■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
```

---

## Animation Guidelines

### ASCII Animation
Implement via frame swapping in Phaser:
```javascript
// Define animation frames as ASCII art strings
const playerWalk = [
  " _O_ \n /|\\\n /> \\",  // Frame 1
  " _O_ \n /|\\\n / \\",  // Frame 2
  " _O_ \n /|\\\n / <\\"  // Frame 3
];

// Create Phaser text animation
this.anims.create({
  key: 'walk',
  frames: playerWalk.map(frame => ({ text: frame })),
  frameRate: 10,
  repeat: -1
});
```

### Mobile Animation Considerations
- **Smooth**: 10-12 FPS sufficient for ASCII (not 60fps)
- **Clear**: Each frame should be distinct on small screens
- **Minimal**: Fewer frames = better performance

---

## Sound Design Placeholder

### Sound Effects Needed
- **Jump**: Short "boop" sound
- **Collectible**: "Ping" or "coin" sound
- **Enemy Hit**: "Bzzt" or "error" sound
- **Level Complete**: Success jingle
- **Death**: Descending tone
- **Menu Select**: Click or blip

### Music Tracks
- **Menu**: Upbeat chiptune
- **Level Theme**: Different tempo per zone
- **Boss Battle**: Intense, faster BPM
- **Completion**: Victory fanfare

### Free Sound Resources
- **Freesound.org**: CC-licensed sounds
- **ZapSplat**: Free SFX (attribution)
- **Chiptone**: Browser-based SFX generator
- **BeepBox**: Online chiptune composer

---

## Asset File Structure

```
app/assets/
├── images/
│   └── game/
│       ├── ascii/
│       │   ├── player.txt          # ASCII art definitions
│       │   ├── enemies.txt
│       │   ├── collectibles.txt
│       │   └── tiles.txt
│       └── pixel/                   # Future pixel art
│           ├── player-sheet.png
│           ├── enemies-sheet.png
│           └── tiles-sheet.png
│
├── audio/
│   ├── music/
│   │   ├── menu-theme.ogg
│   │   ├── level-1-theme.ogg
│   │   └── boss-theme.ogg
│   └── sfx/
│       ├── jump.ogg
│       ├── collectible.ogg
│       ├── hit.ogg
│       └── death.ogg
│
└── fonts/
    ├── monospace-game.ttf          # For ASCII rendering
    └── pixel-font.ttf               # For UI text
```

---

## Responsive Design (Mobile-First)

### ASCII Character Sizing
```css
/* Mobile (default) */
.game-ascii {
  font-size: 12px;
  line-height: 12px;
  font-family: 'Courier New', monospace;
}

/* Tablet */
@media (min-width: 768px) {
  .game-ascii {
    font-size: 16px;
    line-height: 16px;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .game-ascii {
    font-size: 20px;
    line-height: 20px;
  }
}
```

### Canvas Scaling
- Mobile: 320x568 (iPhone SE reference)
- Tablet: 768x1024
- Desktop: 1920x1080 (scaled down)

---

## Phaser Integration

### Loading ASCII Assets
```javascript
// BootScene.js
preload() {
  // Load ASCII art as JSON or text
  this.load.json('ascii-player', 'assets/ascii/player.json');
  this.load.json('ascii-enemies', 'assets/ascii/enemies.json');

  // Or inline definitions
  this.asciiPlayer = {
    idle: " _O_ \n /|\\\n / \\",
    walk: [" _O_ \n /|\\\n /> \\", " _O_ \n /|\\\n / \\", " _O_ \n /|\\\n / <\\"],
    jump: "  O  \n /|\\\n / \\"
  };
}

create() {
  // Create text object for player
  this.player = this.add.text(100, 300, this.asciiPlayer.idle, {
    fontFamily: 'Courier New',
    fontSize: '16px',
    color: '#00FF00'
  });
}
```

### Rendering Performance
- Use Phaser's text caching
- Limit animation frame updates
- Pool text objects for enemies

---

## Asset Creation Workflow

### Phase 1: ASCII MVP
1. Define all characters in text files
2. Create basic animations (2-3 frames each)
3. Test on mobile browser
4. Iterate based on readability

### Phase 2: Enhancement (Post-MVP)
1. Design pixel art sprites (if desired)
2. Create sprite sheets
3. Implement sprite-based rendering
4. Add "toggle graphics" option (ASCII ↔ Pixel)

### Phase 3: Polish
1. Add particle effects
2. Screen shake on impacts
3. Smooth transitions
4. Parallax backgrounds

---

## Testing Checklist

### Visual Testing
- [ ] Readable on smallest mobile screen (320px width)
- [ ] Animations smooth at 10-12 FPS
- [ ] Colors have sufficient contrast
- [ ] Text doesn't overlap/clip
- [ ] Works in portrait and landscape

### Performance Testing
- [ ] 60 FPS gameplay maintained
- [ ] No stuttering on animation changes
- [ ] Fast asset loading (< 2 seconds)
- [ ] Low memory usage on mobile

---

## Next Steps

1. Create ASCII art asset files (ready to use)
2. Set up Phaser text rendering
3. Test first level with ASCII graphics
4. Gather feedback on visual style
5. Decide: stick with ASCII or migrate to pixel art

---

*Document Version: 1.0*
*Last Updated: 2025-10-10*
