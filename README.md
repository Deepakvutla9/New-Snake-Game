# New Snake Game

A beginner-friendly local browser game where you steer a worm around a large arena, eat food, grow longer, and avoid walls and AI worms.

Live site: https://deepakvutla9.github.io/New-Snake-Game/

## How to Play Locally

Open `index.html` in your browser.

Controls:

- Move your mouse over the arena to steer the worm.
- Eat glowing food dots to grow longer.
- Collect gift boxes for temporary powers.
- Defeat AI worms by touching them.
- Avoid touching the arena walls.
- Defeat all 20 AI worms to win.
- Use the minimap to understand where everyone is in the larger arena.
- Press `R` to restart after game over.

Gift powers:

- `Speed` shows `>>>` and makes your snake move faster for a short time.
- `Magnet` shows a magnet icon and pulls nearby food toward your snake.
- `Shield` shows a shield icon and gives a stronger AI takedown.
- `Growth` shows `+3` and instantly adds extra length.

## What Each File Does

- `index.html` creates the page and the canvas where the game is drawn.
- `styles.css` controls the layout, colors, scoreboard, and responsive sizing.
- `game.js` contains the game logic: movement, food, growth, gift powers, camera follow, AI worms, collision, drawing, and restart.

## Learning Path

Study the game in this order:

1. `resetGame()` sets the starting state.
2. `gameLoop()` runs the game many times per second.
3. `updatePlayer()` reads the mouse as a steering direction for your worm.
4. `checkFoodCollisions()` grows worms when they eat food.
5. `checkWallCollision()` ends the game when the worm hits a wall.
6. The draw functions turn the game state into pixels on the canvas.

After the AI update, also study:

- `world` and `camera`, which make the arena bigger than the screen.
- `createWorm()`, which creates both the player and AI worms.
- `updateAiWorms()`, which makes AI worms choose food and move toward it.
- `checkAiCollision()`, which removes AI worms when they hit the player.
- `createGift()`, `activateGift()`, and `updatePowerTimer()`, which control bonus gift powers.

Next good features to build:

- Add a local leaderboard.
- Add sound effects.
- Add main menu and difficulty settings.
- Add stronger power-up visuals and sound cues.
