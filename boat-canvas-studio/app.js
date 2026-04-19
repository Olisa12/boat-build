const canvas = document.getElementById("artboard");
const ctx = canvas.getContext("2d");

const penBtn = document.getElementById("pen-btn");
const eraseBtn = document.getElementById("erase-btn");
const stampBoatBtn = document.getElementById("stamp-boat-btn");
const stampSunBtn = document.getElementById("stamp-sun-btn");
const stampScaleBtn = document.getElementById("stamp-scale-btn");
const colorInput = document.getElementById("color-input");
const sizeInput = document.getElementById("size-input");
const sizeLabel = document.getElementById("size-label");
const sceneBtn = document.getElementById("scene-btn");
const waterBtn = document.getElementById("water-btn");
const clearBtn = document.getElementById("clear-btn");

let currentTool = "pen";
let drawing = false;
let lastPoint = null;

setActiveTool("pen");
drawSkyBackground();

penBtn.addEventListener("click", () => setActiveTool("pen"));
eraseBtn.addEventListener("click", () => setActiveTool("eraser"));
stampBoatBtn.addEventListener("click", () => setActiveTool("stamp-boat"));
stampSunBtn.addEventListener("click", () => setActiveTool("stamp-sun"));
stampScaleBtn.addEventListener("click", () => setActiveTool("stamp-scale"));

sizeInput.addEventListener("input", () => {
  sizeLabel.textContent = `${sizeInput.value}px`;
});

sceneBtn.addEventListener("click", drawScene);
waterBtn.addEventListener("click", () => drawWater(canvas.height * 0.62));
clearBtn.addEventListener("click", () => {
  drawSkyBackground();
});

canvas.addEventListener("pointerdown", onPointerDown);
canvas.addEventListener("pointermove", onPointerMove);
canvas.addEventListener("pointerup", onPointerUp);
canvas.addEventListener("pointerleave", onPointerUp);

function setActiveTool(tool) {
  currentTool = tool;

  [penBtn, eraseBtn, stampBoatBtn, stampSunBtn, stampScaleBtn].forEach((button) => {
    button.classList.remove("active");
  });

  const activeMap = {
    pen: penBtn,
    eraser: eraseBtn,
    "stamp-boat": stampBoatBtn,
    "stamp-sun": stampSunBtn,
    "stamp-scale": stampScaleBtn
  };

  activeMap[currentTool].classList.add("active");
}

function onPointerDown(event) {
  const point = getCanvasPoint(event);

  if (currentTool.startsWith("stamp")) {
    stampAt(point.x, point.y);
    return;
  }

  drawing = true;
  lastPoint = point;
}

function onPointerMove(event) {
  if (!drawing) {
    return;
  }

  const point = getCanvasPoint(event);
  drawStroke(lastPoint, point);
  lastPoint = point;
}

function onPointerUp() {
  drawing = false;
  lastPoint = null;
}

function drawStroke(from, to) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = Number(sizeInput.value);

  if (currentTool === "eraser") {
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "rgba(0,0,0,1)";
  } else {
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = colorInput.value;
  }

  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.restore();
}

function stampAt(x, y) {
  if (currentTool === "stamp-boat") {
    drawBoat(x, y, 1);
  } else if (currentTool === "stamp-sun") {
    drawSun(x, y, 42);
  } else if (currentTool === "stamp-scale") {
    drawWhiteScale(x, y, 1);
  }
}

function drawScene() {
  drawSkyBackground();
  const waterY = canvas.height * 0.62;
  drawWater(waterY);
  drawSun(canvas.width * 0.14, canvas.height * 0.16, 54);
  drawBoat(canvas.width * 0.55, waterY - 16, 1.15);
  drawWhiteScale(canvas.width * 0.85, canvas.height * 0.2, 1.05);
}

function drawSkyBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, "#c8e9ff");
  sky.addColorStop(0.65, "#bfe4ff");
  sky.addColorStop(1, "#8cc2ea");

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawWater(startY) {
  const sea = ctx.createLinearGradient(0, startY, 0, canvas.height);
  sea.addColorStop(0, "#5aa6d9");
  sea.addColorStop(1, "#275b8f");

  ctx.fillStyle = sea;
  ctx.fillRect(0, startY, canvas.width, canvas.height - startY);

  ctx.strokeStyle = "rgba(255,255,255,0.26)";
  ctx.lineWidth = 2;

  for (let y = startY + 16; y < canvas.height; y += 20) {
    ctx.beginPath();
    for (let x = 0; x <= canvas.width; x += 12) {
      const waveY = y + Math.sin((x + y) * 0.03) * 3;
      if (x === 0) {
        ctx.moveTo(x, waveY);
      } else {
        ctx.lineTo(x, waveY);
      }
    }
    ctx.stroke();
  }
}

function drawSun(x, y, radius) {
  const glow = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius * 1.8);
  glow.addColorStop(0, "rgba(255, 238, 160, 0.95)");
  glow.addColorStop(1, "rgba(255, 238, 160, 0)");

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffd86b";
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawBoat(x, y, scale) {
  const w = 220 * scale;
  const h = 58 * scale;

  const hull = ctx.createLinearGradient(x - w * 0.5, y, x + w * 0.5, y + h);
  hull.addColorStop(0, "#8a5a2f");
  hull.addColorStop(1, "#5d3a1d");

  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y);
  ctx.lineTo(x + w * 0.5, y);
  ctx.lineTo(x + w * 0.38, y + h);
  ctx.lineTo(x - w * 0.4, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#3f2613";
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    const py = y + 12 + i * 10;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.4, py);
    ctx.lineTo(x + w * 0.35, py);
    ctx.stroke();
  }

  ctx.fillStyle = "#654020";
  ctx.fillRect(x - 3, y - 112 * scale, 6, 112 * scale);

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(x + 4, y - 108 * scale);
  ctx.lineTo(x + 90 * scale, y - 38 * scale);
  ctx.lineTo(x + 4, y - 24 * scale);
  ctx.closePath();
  ctx.fill();
}

function drawWhiteScale(x, y, scale) {
  const w = 130 * scale;
  const h = 52 * scale;

  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#cad4de";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.roundRect(x - w * 0.5, y - h * 0.5, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#c7d0d8";
  ctx.lineWidth = 1.5;
  const left = x - w * 0.38;
  const right = x + w * 0.38;
  const top = y - h * 0.12;

  for (let i = 0; i <= 10; i += 1) {
    const tickX = left + ((right - left) / 10) * i;
    const tickHeight = i % 5 === 0 ? 16 : 9;
    ctx.beginPath();
    ctx.moveTo(tickX, top);
    ctx.lineTo(tickX, top + tickHeight);
    ctx.stroke();
  }

  ctx.fillStyle = "#9da9b5";
  ctx.font = `${Math.round(12 * scale)}px Manrope`;
  ctx.textAlign = "center";
  ctx.fillText("WHITE SCALE", x, y + h * 0.3);
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  return { x, y };
}
