const CONFIG = {
  uCount: 30,
  vCount: 30,
  meshDistortion: 0.01,
  geometry: {
    c: 0.30,
    n: 5,
    depth: 0.18,
    k: 0.50
  }
};

let land;
let animating = true;
let animLabel;

// Object grouping all parameters and their states
const params = {
  uMin: { name: 'uMin', min: -100, max: 100, initial:  0, step: 0.1, y: 10,  anim: { amp: 1.40, freq: 1.7, phase: 0.0 }, base:  0, val:  0, prev:  0, ui: null },
  uMax: { name: 'uMax', min: -100, max: 100, initial:  5, step: 0.1, y: 55,  anim: { amp: 1.50, freq: 1.5, phase: 1.2 }, base:  5, val:  5, prev:  5, ui: null },
  vMin: { name: 'vMin', min: -100, max: 100, initial: -1, step: 0.1, y: 100, anim: { amp: 1.30, freq: 1.9, phase: 2.5 }, base: -1, val: -1, prev: -1, ui: null },
  vMax: { name: 'vMax', min: -100, max: 100, initial:  1, step: 0.1, y: 145, anim: { amp: 1.35, freq: 1.6, phase: 4.0 }, base:  1, val:  1, prev:  1, ui: null }
};

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  describe("A rotating, warped tube");
  frameRate(24);

  setupUI();
  rebuildGeometry();
}

function setupUI() {
  for (let key in params) {
    let p = params[key];
    p.ui = createLabeledSlider(p.name, p.min, p.max, p.initial, p.step, p.y);
    p.val = p.initial;
    p.prev = p.initial;
    p.base = p.initial; // Used as the base value around which animation oscillates
  }

  animLabel = createDiv("Animation: ON  (press SPACE to toggle)");
  animLabel.position(20, 20);
  animLabel.style("color", "#2a2");
  animLabel.style("font-family", "monospace");
  animLabel.style("font-size", "16px");
  animLabel.style("font-weight", "bold");
  animLabel.style("background-color", "rgba(0,0,0,0.5)");
  animLabel.style("padding", "5px 10px");
  animLabel.style("border-radius", "4px");
}

function createLabeledSlider(label, min, max, value, step, y) {
  let lbl = createDiv(label + ":");
  lbl.position(10, y);
  lbl.style("color", "#333");
  lbl.style("font-family", "monospace");
  lbl.style("font-size", "14px");
  lbl.hide();

  let inp = createInput(String(value), "number");
  inp.position(70, y - 2);
  inp.style("width", "60px");
  inp.style("font-family", "monospace");
  inp.style("font-size", "14px");
  inp.hide();

  let slider = createSlider(min, max, value, step);
  slider.position(10, y + 20);
  slider.style("width", "200px");
  slider.hide();

  slider.input(() => {
    inp.value(slider.value());
  });

  inp.input(() => {
    let v = Number(inp.value());
    if (!isNaN(v)) {
      slider.value(v);
    }
  });

  return { slider, label: lbl, input: inp };
}

function rebuildGeometry() {
  let uMax = params.uMax.val;
  let uMin = params.uMin.val;
  let vMax = params.vMax.val;
  let vMin = params.vMin.val;
  let { uCount, vCount, meshDistortion, geometry: { c, n, depth, k } } = CONFIG;

  land = buildGeometry(() => {
    for (let iv = vCount - 1; iv >= 0; iv--) {
      beginShape(QUAD_STRIP);
      for (let iu = 0; iu <= uCount; iu++) {
        let u = map(iu, 0, uCount, uMin, uMax);
        let v = map(iv, 0, vCount, vMin, vMax);
        addTwistedVertex(u, v, c, n, depth, k, meshDistortion);

        let vNext = map(iv + 1, 0, vCount, vMin, vMax);
        addTwistedVertex(u, vNext, c, n, depth, k, meshDistortion);
      }
      endShape();
    }
  });
  land.computeNormals(SMOOTH);
}

// Twisted shell: Dini-surface base + radial ridges + axial twist
// R(v)     = 1 + depth * cos(n*v)   -> n ridges along latitude
// twist(v) = k * v                  -> ridges spiral around the axis
// z        = sin(v) + c * u         -> helical rise (Dini param)
function addTwistedVertex(u, v, c, n, depth, k, distortion) {
  let r1 = distortion * random(-1, 1);
  let r2 = distortion * random(-1, 1);
  let r3 = distortion * random(-1, 1);

  let R = 1 + depth * cos(n * v);
  let t = k * v;
  
  vertex(
    R * cos(u + t) * cos(v) + r1,
    R * sin(u + t) * cos(v) + r2,
    sin(v) + c * u + r3
  );
}

function keyPressed() {
  if (key === " " || keyCode === 32) {
    animating = !animating;
    if (animating) {
      // Capture current slider values as the animation center
      for (let key in params) {
        params[key].base = params[key].ui.slider.value();
      }
      animLabel.html("Animation: ON  (press SPACE to toggle)");
      animLabel.style("color", "#2a2");
    } else {
      animLabel.html("Animation: OFF  (press SPACE to toggle)");
      animLabel.style("color", "#999");
    }
  }
}

function draw() {
  background(0);
  orbitControl();

  updateParameters();
  setupLighting();
  drawScene();
}

function updateParameters() {
  let needsRebuild = false;

  // 1. Animate parameters when enabled
  if (animating) {
    let t = millis() / 500.0;
    for (let key in params) {
      let p = params[key];
      let animVal = p.base + p.anim.amp * sin(t * p.anim.freq + p.anim.phase);
      p.ui.slider.value(animVal);
      p.ui.input.value(nf(animVal, 1, 1));
    }
  }

  // 2. Read values and sync changes
  for (let key in params) {
    let p = params[key];
    p.val = p.ui.slider.value();

    if (p.val !== p.prev) {
      needsRebuild = true;
      p.prev = p.val;
      p.ui.input.value(p.val);
    }
  }

  // 3. Rebuild geometry if parameters changed
  if (needsRebuild) {
    rebuildGeometry();
  }
}

function setupLighting() {
  noStroke();
  
  ambientLight(20);
  
  // Static directional lights
  pointLight(255, 0, 0, 40, -40, 0);
  directionalLight(0, 255, 0, 1, 1, 0);

  // Dynamic spotlight mapping to mouse
  let locX = (mouseX - width / 2) * 2;
  let locY = (mouseY - height / 2) * 2;
  spotLight(
    100, 100, 255, 
    locX, locY, 200, 
    -locX, -locY, -200, 
    PI / 3
  );
}

function drawScene() {
  // Render main twisted shell
  push();
  ambientMaterial(255, 0, 0); // reflects under any light
  emissiveMaterial(0, 255, 0); // shows color regardless of light
  shininess(10); // adjusts specular reflection intensity
  specularMaterial(0, 0, 255); // reflects color of the light source
  
  translate(0, -100, -30);
  scale(50);
  model(land);
  pop();

  // Render environment box
  push();
  translate(0, 125, 0);
  box(100, 250, 100);
  pop();

  // Render ground plane
  push();
  translate(0, 250, 0);
  rotateX(HALF_PI);
  plane(500);
  pop();

  // Render back wall
  push();
  translate(0, 0, -250);
  plane(500);
  pop();

  // Render side wall
  push();
  translate(-250, 0, 0);
  rotateY(HALF_PI);
  plane(500);
  pop();
}
