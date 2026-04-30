let teapot;

const boxW = 500;
const boxH = 400;
const boxD = 400;

let px = 0;
let py = 0;
let pz = 0;
let vx;
let vy;
let vz;
let rotY = 0;
let rotX = 0;
let renderMode = 0;
let teapotColor;
let labelAlpha = 255;
let labelTimer = 0;

const teapotScale = 5;
const teapotRadius = 50;
const modeNames = [
  "WIREFRAME    1960s",
  "FLAT SHADING    1970s",
  "PHONG SHADING    1975",
  "DIFFUSE    present"
];
const modeDescs = [
  "Early vector displays - geometry only",
  "Flat-shaded polygons, no interpolation",
  "Specular highlights - why Newell built this model",
  "Smooth diffuse shading"
];

function preload() {
  teapot = loadModel("data/teapot.obj", false);
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  teapotColor = color(random(100, 255), random(100, 255), random(100, 255));

  vx = random(1.0, 2.0) * (random(1) > 0.5 ? 1 : -1);
  vy = random(1.0, 2.0) * (random(1) > 0.5 ? 1 : -1);
  vz = random(0.8, 1.5) * (random(1) > 0.5 ? 1 : -1);
}

function draw() {
  background(0);
  drawCamera();
  setupLights();
  updatePosition();
  drawBox();
  drawGrid();
  drawTeapot();
  drawShadow();
  drawLabel();
}

function drawCamera() {
  const camDist = 600;
  const camAngle = frameCount * 0.003;
  camera(cos(camAngle) * camDist, -200, sin(camAngle) * camDist, 0, 0, 0, 0, 1, 0);
}

function setupLights() {
  ambientLight(40, 40, 40);
  directionalLight(200, 200, 200, -1, -1, -1);
  pointLight(150, 150, 255, px, py, pz);
}

function updatePosition() {
  px += vx;
  py += vy;
  pz += vz;

  const halfW = boxW / 2 - teapotRadius;
  const halfH = boxH / 2 - teapotRadius;
  const halfD = boxD / 2 - teapotRadius;

  if (px > halfW || px < -halfW) {
    vx *= -1;
    px = constrain(px, -halfW, halfW);
    changeMode();
  }
  if (py > halfH || py < -halfH) {
    vy *= -1;
    py = constrain(py, -halfH, halfH);
    changeMode();
  }
  if (pz > halfD || pz < -halfD) {
    vz *= -1;
    pz = constrain(pz, -halfD, halfD);
    changeMode();
  }

  rotY += 0.015;
  rotX += 0.008;
}

function drawBox() {
  push();
  noFill();
  stroke(60, 60, 80);
  strokeWeight(1.5);
  box(boxW, boxH, boxD);
  pop();
}

function drawGrid() {
  push();
  translate(0, boxH / 2, 0);
  stroke(40, 40, 60);
  strokeWeight(0.5);
  const gridSize = 20;

  for (let x = -boxW / 2; x <= boxW / 2; x += gridSize) {
    line(x, 0, -boxD / 2, x, 0, boxD / 2);
  }
  for (let z = -boxD / 2; z <= boxD / 2; z += gridSize) {
    line(-boxW / 2, 0, z, boxW / 2, 0, z);
  }
  pop();
}

function drawTeapot() {
  push();
  translate(px, py, pz);
  rotateY(rotY);
  rotateX(rotX);
  scale(teapotScale);
  rotateX(PI / 2);

  switch (renderMode) {
    case 0:
      noFill();
      stroke(teapotColor);
      strokeWeight(0.4);
      break;
    case 1:
      noLights();
      fill(teapotColor);
      noStroke();
      break;
    case 2:
      fill(80, 100, 160);
      specularMaterial(255);
      shininess(60);
      noStroke();
      break;
    case 3:
      fill(teapotColor);
      ambientMaterial(teapotColor);
      shininess(1);
      noStroke();
      break;
  }

  model(teapot);
  pop();
}

function drawShadow() {
  push();
  translate(px, boxH / 2 - 0.5, pz);
  rotateX(HALF_PI);
  noStroke();
  fill(0, 0, 0, 70);
  const shadowScale = map(py, -boxH / 2, boxH / 2, 1.2, 0.3);
  ellipse(0, 0, teapotRadius * 2 * shadowScale, teapotRadius * 2 * shadowScale);
  pop();
}

function drawLabel() {
  resetMatrix();
  camera();
  noLights();

  labelTimer += 1;
  if (labelTimer < 90) labelAlpha = min(255, labelAlpha + 15);
  else if (labelTimer > 150) labelAlpha = max(0, labelAlpha - 8);

  textAlign(CENTER, CENTER);
  fill(255, 255, 255, labelAlpha);
  textSize(22);
  text(modeNames[renderMode], 0, height / 2 - 80);
  fill(180, 180, 200, labelAlpha * 0.75);
  textSize(13);
  text(modeDescs[renderMode], 0, height / 2 - 52);
}

function changeMode() {
  renderMode = (renderMode + 1) % 4;
  labelAlpha = 0;
  labelTimer = 0;
  if (renderMode !== 2) {
    teapotColor = color(random(100, 255), random(100, 255), random(100, 255));
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
