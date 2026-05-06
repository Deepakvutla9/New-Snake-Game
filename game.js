const canvas = document.querySelector("#gameCanvas");
const ctx = canvas.getContext("2d");

const lengthValue = document.querySelector("#lengthValue");
const foodValue = document.querySelector("#foodValue");
const statusValue = document.querySelector("#statusValue");
const powerValue = document.querySelector("#powerValue");

const world = {
  width: 2600,
  height: 1800,
};

const camera = {
  x: 0,
  y: 0,
};

const mouse = {
  x: canvas.width / 2 + 100,
  y: canvas.height / 2,
};

let player;
let aiWorms = [];
let food = [];
let gifts = [];
let foodEaten = 0;
let isGameOver = false;
let endTitle = "Game Over";
let endSubtitle = "Press R to restart";

const giftTypes = [
  {
    type: "speed",
    name: "Speed",
    color: "#38bdf8",
    icon: ">>>",
    duration: 420,
  },
  {
    type: "magnet",
    name: "Magnet",
    color: "#f472b6",
    icon: "magnet",
    duration: 520,
  },
  {
    type: "shield",
    name: "Shield",
    color: "#facc15",
    icon: "shield",
    duration: 480,
  },
  {
    type: "growth",
    name: "Growth",
    color: "#4ade80",
    icon: "+8",
    duration: 1,
  },
];

const aiProfiles = [
  ["Ruby", "#fb7185", "#fecdd3"],
  ["Volt", "#facc15", "#fef08a"],
  ["Moss", "#84cc16", "#d9f99d"],
  ["Nova", "#a78bfa", "#ddd6fe"],
  ["Ember", "#f97316", "#fed7aa"],
  ["Frost", "#38bdf8", "#bae6fd"],
  ["Venom", "#22c55e", "#bbf7d0"],
  ["Comet", "#e879f9", "#f5d0fe"],
  ["Ash", "#94a3b8", "#e2e8f0"],
  ["Lime", "#bef264", "#ecfccb"],
  ["Blaze", "#ef4444", "#fecaca"],
  ["Orbit", "#60a5fa", "#dbeafe"],
  ["Tango", "#fb923c", "#ffedd5"],
  ["Iris", "#818cf8", "#e0e7ff"],
  ["Mint", "#2dd4bf", "#ccfbf1"],
  ["Sunny", "#fbbf24", "#fef3c7"],
  ["Rose", "#f472b6", "#fce7f3"],
  ["Steel", "#64748b", "#cbd5e1"],
  ["Acid", "#a3e635", "#d9f99d"],
  ["Plum", "#c084fc", "#f3e8ff"],
];

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function createWorm(name, x, y, color, headColor, isPlayer = false) {
  return {
    name,
    x,
    y,
    angle: randomBetween(0, Math.PI * 2),
    speed: isPlayer ? 3 : randomBetween(2, 2.6),
    radius: isPlayer ? 13 : 12,
    targetLength: isPlayer ? 7 : 12,
    segments: [],
    color,
    headColor,
    targetFood: null,
    roamTarget: null,
    turnTimer: 0,
    activePower: null,
    powerTimer: 0,
    isPlayer,
  };
}

function createFood() {
  return {
    x: randomBetween(40, world.width - 40),
    y: randomBetween(40, world.height - 40),
    radius: 7,
    color: `hsl(${randomBetween(20, 160)}, 85%, 62%)`,
  };
}

function createGift() {
  const giftType = giftTypes[Math.floor(Math.random() * giftTypes.length)];

  return {
    ...giftType,
    x: randomBetween(70, world.width - 70),
    y: randomBetween(70, world.height - 70),
    radius: 15,
    pulse: randomBetween(0, Math.PI * 2),
  };
}

function createAiWorms() {
  return aiProfiles.map(([name, color, headColor], index) => {
    const angle = (Math.PI * 2 * index) / aiProfiles.length;
    const distance = randomBetween(520, 760);
    const x = world.width / 2 + Math.cos(angle) * distance;
    const y = world.height / 2 + Math.sin(angle) * distance;

    return createWorm(name, x, y, color, headColor);
  });
}

function resetGame() {
  player = createWorm("You", world.width / 2, world.height / 2, "#22c55e", "#67e8f9", true);

  aiWorms = createAiWorms();

  food = Array.from({ length: 180 }, createFood);
  gifts = Array.from({ length: 12 }, createGift);
  foodEaten = 0;
  isGameOver = false;
  endTitle = "Game Over";
  endSubtitle = "Press R to restart";
  statusValue.textContent = "Alive";
  powerValue.textContent = "None";

  mouse.x = canvas.width / 2 + 100;
  mouse.y = canvas.height / 2;
}

function updateCamera() {
  camera.x = player.x - canvas.width / 2;
  camera.y = player.y - canvas.height / 2;

  camera.x = Math.max(0, Math.min(camera.x, world.width - canvas.width));
  camera.y = Math.max(0, Math.min(camera.y, world.height - canvas.height));
}

function shortestAngleTurn(currentAngle, targetAngle) {
  return Math.atan2(Math.sin(targetAngle - currentAngle), Math.cos(targetAngle - currentAngle));
}

function moveWorm(worm, targetX, targetY, turnSpeed = 1) {
  const dx = targetX - worm.x;
  const dy = targetY - worm.y;
  const speed = worm.activePower === "speed" ? worm.speed * 1.55 : worm.speed;
  const targetAngle = Math.atan2(dy, dx);
  const turnAmount = shortestAngleTurn(worm.angle, targetAngle);
  const limitedTurn = Math.max(-turnSpeed, Math.min(turnSpeed, turnAmount));

  worm.angle += limitedTurn;
  worm.x += Math.cos(worm.angle) * speed;
  worm.y += Math.sin(worm.angle) * speed;

  worm.x = Math.max(worm.radius, Math.min(world.width - worm.radius, worm.x));
  worm.y = Math.max(worm.radius, Math.min(world.height - worm.radius, worm.y));

  worm.segments.unshift({ x: worm.x, y: worm.y });

  const maxSegments = worm.targetLength * 5;
  if (worm.segments.length > maxSegments) {
    worm.segments.pop();
  }
}

function moveWormInDirection(worm, targetAngle, turnSpeed = 1) {
  const targetX = worm.x + Math.cos(targetAngle) * 200;
  const targetY = worm.y + Math.sin(targetAngle) * 200;

  moveWorm(worm, targetX, targetY, turnSpeed);
}

function updatePlayer() {
  const playerScreenX = player.x - camera.x;
  const playerScreenY = player.y - camera.y;
  const aimX = mouse.x - playerScreenX;
  const aimY = mouse.y - playerScreenY;
  const aimDistance = Math.hypot(aimX, aimY);

  if (aimDistance > 8) {
    const targetAngle = Math.atan2(aimY, aimX);
    moveWormInDirection(player, targetAngle, 0.12);
  } else {
    moveWormInDirection(player, player.angle, 0.12);
  }

  updatePowerTimer();
  updateMagnetPower();
}

function findNearestFood(worm, maxDistance = Infinity) {
  let closestFood = null;
  let closestDistance = maxDistance;

  for (const piece of food) {
    const distance = Math.hypot(piece.x - worm.x, piece.y - worm.y);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestFood = piece;
    }
  }

  return closestFood;
}

function createRoamTarget() {
  return {
    x: randomBetween(160, world.width - 160),
    y: randomBetween(160, world.height - 160),
  };
}

function updateAiWorms() {
  for (const worm of aiWorms) {
    worm.turnTimer -= 1;

    const reachedRoamTarget =
      worm.roamTarget && Math.hypot(worm.roamTarget.x - worm.x, worm.roamTarget.y - worm.y) < 120;

    if (!worm.roamTarget || reachedRoamTarget || worm.turnTimer <= 0) {
      worm.roamTarget = createRoamTarget();
      worm.turnTimer = randomBetween(160, 300);
    }

    worm.targetFood = findNearestFood(worm, 220);

    let targetX = worm.roamTarget.x;
    let targetY = worm.roamTarget.y;

    if (worm.targetFood) {
      targetX = worm.targetFood.x;
      targetY = worm.targetFood.y;
    }

    const wallBuffer = 180;

    if (
      worm.x < wallBuffer ||
      worm.x > world.width - wallBuffer ||
      worm.y < wallBuffer ||
      worm.y > world.height - wallBuffer
    ) {
      targetX = world.width / 2;
      targetY = world.height / 2;
    }

    const turnSpeed = 0.035;

    moveWorm(worm, targetX, targetY, turnSpeed);
  }
}

function eatFood(worm) {
  let piecesEaten = 0;

  food = food.filter((piece) => {
    const distance = Math.hypot(piece.x - worm.x, piece.y - worm.y);

    if (distance < piece.radius + worm.radius) {
      worm.targetLength += worm.isPlayer ? 0.45 : 0.35;
      piecesEaten += 1;

      if (worm.isPlayer) {
        foodEaten += 1;
      }

      return false;
    }

    return true;
  });

  for (let index = 0; index < piecesEaten; index += 1) {
    food.push(createFood());
  }
}

function checkFoodCollisions() {
  eatFood(player);

  for (const worm of aiWorms) {
    eatFood(worm);
  }
}

function activateGift(gift) {
  if (gift.type === "growth") {
    player.targetLength += 3;
    powerValue.textContent = "Growth +3";
    return;
  }

  player.activePower = gift.type;
  player.powerTimer = gift.duration;
  powerValue.textContent = `${gift.name} ${Math.ceil(gift.duration / 60)}s`;
}

function updatePowerTimer() {
  if (!player.activePower) {
    return;
  }

  player.powerTimer -= 1;

  if (player.powerTimer <= 0) {
    player.activePower = null;
    player.powerTimer = 0;
    powerValue.textContent = "None";
    return;
  }

  const activeGift = giftTypes.find((giftType) => giftType.type === player.activePower);
  const giftName = activeGift ? activeGift.name : "Power";
  powerValue.textContent = `${giftName} ${Math.ceil(player.powerTimer / 60)}s`;
}

function updateMagnetPower() {
  if (player.activePower !== "magnet") {
    return;
  }

  for (const piece of food) {
    const dx = player.x - piece.x;
    const dy = player.y - piece.y;
    const distance = Math.hypot(dx, dy);

    if (distance > 1 && distance < 180) {
      piece.x += (dx / distance) * 5.2;
      piece.y += (dy / distance) * 5.2;
    }
  }
}

function checkGiftCollision() {
  let giftsCollected = 0;

  gifts = gifts.filter((gift) => {
    const distance = Math.hypot(gift.x - player.x, gift.y - player.y);

    if (distance < gift.radius + player.radius) {
      activateGift(gift);
      giftsCollected += 1;
      return false;
    }

    return true;
  });

  for (let index = 0; index < giftsCollected; index += 1) {
    gifts.push(createGift());
  }
}

function checkWallCollision() {
  const hitLeftWall = player.x - player.radius <= 0;
  const hitRightWall = player.x + player.radius >= world.width;
  const hitTopWall = player.y - player.radius <= 0;
  const hitBottomWall = player.y + player.radius >= world.height;

  if (hitLeftWall || hitRightWall || hitTopWall || hitBottomWall) {
    isGameOver = true;
    endTitle = "Game Over";
    endSubtitle = "You hit the wall. Press R to restart";
    statusValue.textContent = "Game Over";
  }
}

function checkAiCollision() {
  for (let wormIndex = aiWorms.length - 1; wormIndex >= 0; wormIndex -= 1) {
    const worm = aiWorms[wormIndex];

    for (const segment of worm.segments) {
      const distance = Math.hypot(segment.x - player.x, segment.y - player.y);

      if (distance < player.radius + worm.radius * 0.75) {
        const bonusLength = player.activePower === "shield" ? 3 : 1.5;
        player.targetLength += bonusLength;
        aiWorms.splice(wormIndex, 1);
        statusValue.textContent = `${worm.name} defeated`;

        if (player.activePower === "shield") {
          player.activePower = null;
          player.powerTimer = 0;
          powerValue.textContent = "Shield Strike";
        }

        checkWinCondition();
        return;
      }
    }
  }
}

function checkWinCondition() {
  if (aiWorms.length > 0) {
    return;
  }

  isGameOver = true;
  endTitle = "You Win";
  endSubtitle = "All AI worms defeated. Press R to play again";
  statusValue.textContent = "Winner";
}

function updateHud() {
  lengthValue.textContent = String(Math.floor(player.targetLength));
  foodValue.textContent = String(foodEaten);
}

function drawArena() {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 1;

  for (let x = 0; x <= world.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, world.height);
    ctx.stroke();
  }

  for (let y = 0; y <= world.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(world.width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 5;
  ctx.strokeRect(0, 0, world.width, world.height);

  ctx.restore();
}

function isOnScreen(item, padding = 80) {
  return (
    item.x > camera.x - padding &&
    item.x < camera.x + canvas.width + padding &&
    item.y > camera.y - padding &&
    item.y < camera.y + canvas.height + padding
  );
}

function drawFood() {
  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  for (const piece of food) {
    if (!isOnScreen(piece)) {
      continue;
    }

    ctx.beginPath();
    ctx.fillStyle = piece.color;
    ctx.shadowColor = piece.color;
    ctx.shadowBlur = 14;
    ctx.arc(piece.x, piece.y, piece.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawSpeedIcon(radius) {
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 16px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(">>>", 0, 1);

  ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(-radius, -radius, radius * 2, radius * 2);
}

function drawMagnetIcon() {
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 2, 11, Math.PI * 0.15, Math.PI * 0.85, true);
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(-13, 4, 6, 8);
  ctx.fillRect(7, 4, 6, 8);
}

function drawShieldIcon() {
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(12, -7);
  ctx.lineTo(9, 8);
  ctx.lineTo(0, 15);
  ctx.lineTo(-9, 8);
  ctx.lineTo(-12, -7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#facc15";
  ctx.fillRect(-2, -7, 4, 15);
}

function drawGrowthIcon() {
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 18px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("+8", 0, 1);
}

function drawGiftIcon(gift) {
  if (gift.icon === ">>>") {
    drawSpeedIcon(gift.radius);
    return;
  }

  if (gift.icon === "magnet") {
    drawMagnetIcon();
    return;
  }

  if (gift.icon === "shield") {
    drawShieldIcon();
    return;
  }

  drawGrowthIcon();
}

function drawGifts() {
  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  for (const gift of gifts) {
    if (!isOnScreen(gift)) {
      continue;
    }

    gift.pulse += 0.06;
    const glowSize = 4 + Math.sin(gift.pulse) * 2;

    ctx.save();
    ctx.translate(gift.x, gift.y);
    ctx.rotate(Math.sin(gift.pulse) * 0.08);

    ctx.fillStyle = gift.color;
    ctx.shadowColor = gift.color;
    ctx.shadowBlur = 18 + glowSize;
    ctx.beginPath();
    ctx.roundRect(-gift.radius, -gift.radius, gift.radius * 2, gift.radius * 2, 6);
    ctx.fill();

    ctx.shadowBlur = 0;
    drawGiftIcon(gift);

    ctx.strokeStyle = "rgba(15, 23, 42, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-gift.radius, -gift.radius, gift.radius * 2, gift.radius * 2, 6);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawBodyScale(segment, index, worm) {
  if (index % 7 !== 0) {
    return;
  }

  ctx.beginPath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.arc(segment.x - 3, segment.y - 3, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawSnakeHead(worm) {
  const headLength = worm.radius * 2.1;
  const headWidth = worm.radius * 1.55;
  const noseX = Math.cos(worm.angle) * headLength;
  const noseY = Math.sin(worm.angle) * headLength;

  ctx.save();
  ctx.translate(worm.x, worm.y);
  ctx.rotate(worm.angle);

  const headGradient = ctx.createLinearGradient(-headLength * 0.6, 0, headLength, 0);
  headGradient.addColorStop(0, worm.color);
  headGradient.addColorStop(1, worm.headColor);

  ctx.beginPath();
  ctx.fillStyle = headGradient;
  ctx.moveTo(headLength, 0);
  ctx.quadraticCurveTo(headLength * 0.25, -headWidth, -headLength * 0.72, -headWidth * 0.48);
  ctx.quadraticCurveTo(-headLength * 0.96, 0, -headLength * 0.72, headWidth * 0.48);
  ctx.quadraticCurveTo(headLength * 0.25, headWidth, headLength, 0);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  for (let row = -1; row <= 1; row += 1) {
    ctx.beginPath();
    ctx.ellipse(-4, row * 7, 4.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const eyePositions = [
    { x: worm.radius * 0.52, y: -worm.radius * 0.55 },
    { x: worm.radius * 0.52, y: worm.radius * 0.55 },
  ];

  for (const eye of eyePositions) {
    ctx.beginPath();
    ctx.fillStyle = "#f8fafc";
    ctx.ellipse(eye.x, eye.y, 5.6, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.fillStyle = "#111827";
    ctx.ellipse(eye.x + 1.5, eye.y, 1.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(worm.radius * 1.4, -3.2, 1.5, 0, Math.PI * 2);
  ctx.arc(worm.radius * 1.4, 3.2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  if (worm.isPlayer) {
    ctx.strokeStyle = "#fb7185";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(headLength - 1, 0);
    ctx.lineTo(headLength + 14, 0);
    ctx.lineTo(headLength + 22, -6);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(headLength + 14, 0);
    ctx.lineTo(headLength + 22, 6);
    ctx.stroke();
  }

  ctx.restore();

  ctx.beginPath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.arc(worm.x + noseX * 0.35, worm.y + noseY * 0.35, worm.radius * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

function drawWorm(worm) {
  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  for (let index = worm.segments.length - 1; index >= 0; index -= 1) {
    const segment = worm.segments[index];

    if (!isOnScreen(segment)) {
      continue;
    }

    const size = Math.max(6, worm.radius - index * 0.03);

    ctx.beginPath();
    ctx.fillStyle = worm.color;
    ctx.arc(segment.x, segment.y, size, 0, Math.PI * 2);
    ctx.fill();

    drawBodyScale(segment, index, worm);
  }

  drawSnakeHead(worm);

  if (worm.isPlayer && worm.activePower) {
    const powerColor = giftTypes.find((giftType) => giftType.type === worm.activePower)?.color || "#f8fafc";

    ctx.beginPath();
    ctx.strokeStyle = powerColor;
    ctx.lineWidth = worm.activePower === "shield" ? 4 : 2;
    ctx.shadowColor = powerColor;
    ctx.shadowBlur = 12;
    ctx.arc(worm.x, worm.y, worm.radius * 2.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

function drawLeaderboard() {
  const worms = [player, ...aiWorms]
    .map((worm) => ({ name: worm.name, length: Math.floor(worm.targetLength) }))
    .sort((a, b) => b.length - a.length);
  const visibleWorms = worms.slice(0, 6);

  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fillRect(canvas.width - 202, 16, 186, 190);

  ctx.fillStyle = "#e2e8f0";
  ctx.textAlign = "left";
  ctx.font = "700 16px Arial";
  ctx.fillText("Leaderboard", canvas.width - 186, 42);

  ctx.font = "14px Arial";
  visibleWorms.forEach((worm, index) => {
    ctx.fillStyle = worm.name === "You" ? "#67e8f9" : "#cbd5e1";
    ctx.fillText(`${index + 1}. ${worm.name} - ${worm.length}`, canvas.width - 186, 70 + index * 20);
  });

  ctx.fillStyle = "#facc15";
  ctx.font = "700 14px Arial";
  ctx.fillText(`AI left: ${aiWorms.length}`, canvas.width - 186, 186);
}

function drawMiniMap() {
  const mapWidth = 150;
  const mapHeight = 104;
  const mapX = 16;
  const mapY = 16;
  const scaleX = mapWidth / world.width;
  const scaleY = mapHeight / world.height;

  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fillRect(mapX, mapY, mapWidth, mapHeight);

  ctx.strokeStyle = "#475569";
  ctx.strokeRect(mapX, mapY, mapWidth, mapHeight);

  for (const worm of [player, ...aiWorms]) {
    ctx.fillStyle = worm.isPlayer ? "#67e8f9" : worm.headColor;
    ctx.beginPath();
    ctx.arc(mapX + worm.x * scaleX, mapY + worm.y * scaleY, worm.isPlayer ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGameOver() {
  if (!isGameOver) {
    return;
  }

  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#f8fafc";
  ctx.textAlign = "center";
  ctx.font = "700 48px Arial";
  ctx.fillText(endTitle, canvas.width / 2, canvas.height / 2 - 18);

  ctx.font = "22px Arial";
  ctx.fillText(endSubtitle, canvas.width / 2, canvas.height / 2 + 24);
}

function gameLoop() {
  if (!isGameOver) {
    updatePlayer();
    updateAiWorms();
    checkFoodCollisions();
    checkGiftCollision();
    checkWallCollision();
    checkAiCollision();
    updateCamera();
    updateHud();
  }

  drawArena();
  drawFood();
  drawGifts();

  for (const worm of aiWorms) {
    drawWorm(worm);
  }

  drawWorm(player);
  drawMiniMap();
  drawLeaderboard();
  drawGameOver();

  requestAnimationFrame(gameLoop);
}

canvas.addEventListener("mousemove", (event) => {
  const canvasBox = canvas.getBoundingClientRect();
  const scaleX = canvas.width / canvasBox.width;
  const scaleY = canvas.height / canvasBox.height;

  mouse.x = (event.clientX - canvasBox.left) * scaleX;
  mouse.y = (event.clientY - canvasBox.top) * scaleY;
});

window.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "r") {
    resetGame();
  }
});

resetGame();
gameLoop();
