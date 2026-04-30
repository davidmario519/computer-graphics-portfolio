const id = document.body.dataset.id || "00";
const title = document.body.dataset.title || "placeholder";
const root = document.querySelector("main");
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
root.appendChild(canvas);

function resize() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function draw(time) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const t = time * 0.001;
  const numericId = Number(id);

  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(255, 176, 0, 0.18)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + Math.sin(t + x * 0.02) * 8, height);
    ctx.stroke();
  }

  ctx.strokeStyle = "#e8e8e8";
  ctx.globalAlpha = 0.72;
  const count = 16 + numericId;
  for (let i = 0; i < count; i += 1) {
    const a = (Math.PI * 2 * i) / count + t * (0.16 + numericId * 0.006);
    const r = Math.min(width, height) * (0.16 + (i % 5) * 0.035);
    const x = width / 2 + Math.cos(a) * r;
    const y = height / 2 + Math.sin(a * 1.7) * r * 0.62;

    ctx.beginPath();
    ctx.rect(x - 4, y - 4, 8, 8);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#ffb000";
  ctx.font = "12px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(`${id} / ${title}`, 22, 30);
  ctx.fillStyle = "#666666";
  ctx.fillText("replace this file with the final p5.js sketch", 22, 52);

  requestAnimationFrame(draw);
}

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(draw);
