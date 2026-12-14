(function (global) {
  const THREE = global.THREE;

  const CARD_RADIUS = 3.9;
  const CARD_AREA = 1.3 * 1.625;
  const CARD_CORNER = 0.035;
  const CARD_SEGMENTS = [28, 24];

  const GRID_RADIUS = 32;
  const GRID_HEIGHT = 220;
  const GRID_CELLS = 160;
  const GRID_CELL_SIZE = (2 * Math.PI * GRID_RADIUS) / GRID_CELLS;

  const SPIRAL_ANGLE = (2 * Math.PI) / 8;
  const STRAND_ANGLE = (2 * Math.PI) / 4;
  const CARD_ANGLE = SPIRAL_ANGLE * 0.25;
  const ROW_GAP = 0.6;
  const SHELLS = [-0.3, 0.8, 1.9];
  const NUDGE = 0.15;

  const FOLD = 0.35;
  const FLOAT = 0.5;
  const TUMBLE = [0.4, 0.45];
  const REST_TUMBLE = [0.105, 0.07];

  const FIGURE_HEIGHT = 3.4;
  const FIGURE_RADIUS = 3.0;
  const FIGURE_SIZE = [422, 425];
  const FIGURE_COLS = 4;
  const FIGURE_ROWS = 2;
  const FIGURE_FRAMES = FIGURE_COLS * FIGURE_ROWS;
  const FIGURE_STEP = 0.12;
  const FIGURE_SHEET = './img/figure/figure-sheet.webp';
  const FIGURE_STILL = './img/figure/figure.webp';

  const FRAME_FIT = 5.2;
  const FRAME_COVER = 0.68;

  const cardVertexShader = `
    uniform float uCenter;
    uniform vec2 uSize;
    uniform float uBendH;
    uniform float uBendV;
    uniform vec2 uTumble;
    uniform float uPress;
    varying vec2 vUv;
    varying float vBack;
    varying float vFacing;

    void main() {
      vUv = uv;
      vec2 q = (uv - 0.5) * 2.0;
      vec3 point = position - normal * ((1.0 - q.x * q.x) * uBendH + (1.0 - q.y * q.y) * uBendV) * uSize.y / 2.09;
      vec3 facing = normal;
      vec3 middle = vec3(0.0, 0.0, ${CARD_RADIUS.toFixed(1)});
      point = middle + (point - middle) * (1.0 + uPress * 0.1);

      if (uTumble != vec2(0.0)) {
        float sx = sin(uTumble.x);
        float cx = cos(uTumble.x);
        float sy = sin(uTumble.y);
        float cy = cos(uTumble.y);
        mat3 tiltX = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
        mat3 tiltZ = mat3(cy, sy, 0.0, -sy, cy, 0.0, 0.0, 0.0, 1.0);
        point = middle + tiltZ * tiltX * (point - middle);
        facing = tiltZ * tiltX * facing;
      }

      vec4 view = modelViewMatrix * vec4(point, 1.0);
      vBack = clamp((-view.z - uCenter) / ${CARD_RADIUS.toFixed(1)} * 0.5 + 0.5, 0.0, 1.0);
      vFacing = abs(dot(normalize(normalMatrix * facing), normalize(-view.xyz)));
      gl_Position = projectionMatrix * view;
    }
  `;

  const cardFragmentShader = `
    uniform sampler2D uMap;
    uniform vec2 uSize;
    uniform vec3 uBackground;
    uniform float uHover;
    uniform float uFade;
    uniform float uHide;
    varying vec2 vUv;
    varying float vBack;
    varying float vFacing;

    void main() {
      vec2 point = (vUv - 0.5) * uSize;
      vec2 corner = abs(point) - (uSize * 0.5 - ${CARD_CORNER.toFixed(3)});
      float edge = length(max(corner, 0.0)) + min(max(corner.x, corner.y), 0.0) - ${CARD_CORNER.toFixed(3)};
      float soft = fwidth(edge);
      float alpha = 1.0 - smoothstep(-soft, soft, edge);

      vec2 uv = vUv;
      if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

      vec3 color = texture2D(uMap, uv).rgb;
      float back = vBack * (1.0 - uHover);
      float grey = dot(color, vec3(0.299, 0.587, 0.114));
      color = mix(color, vec3(grey), back * 0.15);
      color *= mix(0.9, 1.0, vFacing);
      color = mix(color, uBackground, back * 0.15 + uFade);
      color = mix(color, uBackground, uHide);

      gl_FragColor = vec4(color, alpha);
      #include <colorspace_fragment>
    }
  `;

  const gridVertexShader = `
    uniform float uFlat;
    uniform float uUnscale;
    uniform float uBendH;
    uniform float uBendV;
    varying vec2 vUv;
    varying float vY;

    void main() {
      vUv = uv;
      vY = position.y;
      float theta = uv.x * 6.2831853;
      vec3 laid = vec3(-${GRID_RADIUS.toFixed(1)} * (theta - 3.1415927) * uUnscale, position.y, -${GRID_RADIUS.toFixed(1)});
      vec4 clip = projectionMatrix * modelViewMatrix * vec4(mix(position, laid, uFlat), 1.0);

      if (clip.w > 0.0) {
        vec2 q = clamp(clip.xy / clip.w, -1.0, 1.0);
        clip.xy *= 1.0 - 0.15 * ((1.0 - q.x * q.x) * uBendH + (1.0 - q.y * q.y) * uBendV) * (1.0 - uFlat);
      }

      gl_Position = clip;
    }
  `;

  const gridFragmentShader = `
    uniform float uScroll;
    uniform float uFlat;
    uniform float uAlpha;
    uniform float uStrength;
    uniform vec3 uColor;
    uniform float uLine;
    varying vec2 vUv;
    varying float vY;

    float lines(vec2 p) {
      vec2 d = abs(fract(p - 0.5) - 0.5);
      vec2 w = fwidth(p);
      float px = max(uLine, 1.0);
      vec2 l = 1.0 - smoothstep(vec2(0.0), w * px, d);
      return max(l.x, l.y) * uLine / px;
    }

    void main() {
      vec2 p = vec2(
        vUv.x * ${GRID_CELLS.toFixed(1)} + uScroll * 1.2 * (1.0 - uFlat),
        (vY - uScroll * ${(0.2 * ROW_GAP).toFixed(3)}) / ${GRID_CELL_SIZE.toFixed(4)}
      );
      float amount = lines(p / 4.0) * uStrength;
      amount *= 1.0 - smoothstep(70.0, 110.0, abs(vY));
      gl_FragColor = vec4(uColor, amount * uAlpha);
      #include <colorspace_fragment>
    }
  `;

  function cardSize(aspect) {
    const ratio = aspect || 1.5;
    return {
      width: Math.sqrt(CARD_AREA * ratio),
      height: Math.sqrt(CARD_AREA / ratio),
    };
  }

  function cardGeometry(width, height, radius) {
    const geometry = new THREE.PlaneGeometry(
      width,
      height,
      CARD_SEGMENTS[0],
      CARD_SEGMENTS[1]
    );
    const positions = geometry.attributes.position;
    const normals = geometry.attributes.normal;

    for (let i = 0; i < positions.count; i += 1) {
      const angle = positions.getX(i) / radius;
      positions.setXYZ(
        i,
        Math.sin(angle) * radius,
        positions.getY(i),
        Math.cos(angle) * radius
      );
      normals.setXYZ(i, Math.sin(angle), 0, Math.cos(angle));
    }

    geometry.computeBoundingSphere();
    return geometry;
  }

  function wrapIndex(value, size) {
    return ((value % size) + size) % size;
  }

  function smoothStep(value, from, to) {
    const ratio = Math.min(1, Math.max(0, (value - from) / (to - from)));
    return ratio * ratio * (3 - 2 * ratio);
  }

  function resolveTexture(source) {
    if (window.location.protocol === 'file:' && window.TEXTURE_DATA && window.TEXTURE_DATA[source]) {
      return window.TEXTURE_DATA[source];
    }
    return source;
  }

  class Scene {
    constructor(canvas, onPick, onHover) {
      this.canvas = canvas;
      this.onPick = onPick;
      this.onHover = onHover || null;
      this.cards = [];
      this.projects = [];
      this.textures = [];
      this.slots = 0;
      this.round = 1;
      this.hovered = null;
      this.mode = 'spiral';
      this.locked = false;
      this.dark = false;
      this.scroll = 0;
      this.scrollTarget = 0;
      this.turn = 0;
      this.float = 0;
      this.floatTarget = 0;
      this.time = 0;
      this.drag = null;
      this.figureHome = new THREE.Vector3();
      this.pointer = new THREE.Vector2();
      this.pointerTarget = new THREE.Vector2();
      this.offset = new THREE.Vector3();
      this.distance = 14;

      this.renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setClearColor(0x000000, 0);

      this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      this.camera.position.set(0, 0, this.distance);

      this.world = new THREE.Scene();
      this.cardGroup = new THREE.Group();
      this.world.add(this.cardGroup);

      this.buildGrid();
      this.buildFigure();

      this.raycaster = new THREE.Raycaster();
      this.bindEvents();
      this.resize();
    }

    buildGrid() {
      const geometry = new THREE.CylinderGeometry(
        GRID_RADIUS,
        GRID_RADIUS,
        GRID_HEIGHT,
        256,
        72,
        true
      );

      const material = new THREE.ShaderMaterial({
        vertexShader: gridVertexShader,
        fragmentShader: gridFragmentShader,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uScroll: { value: 0 },
          uFlat: { value: 0 },
          uUnscale: { value: 1 },
          uAlpha: { value: 1 },
          uStrength: { value: 0.09 },
          uColor: { value: new THREE.Color(0x000000) },
          uLine: { value: 1.2 },
          uBendH: { value: 0 },
          uBendV: { value: 0 },
        },
      });

      this.grid = new THREE.Mesh(geometry, material);
      this.grid.renderOrder = -1;
      this.grid.frustumCulled = false;
      this.world.add(this.grid);
    }

    buildFigure() {
      this.frame = 0;
      this.frameTime = 0;
      this.frames = FIGURE_FRAMES;

      const loader = new THREE.TextureLoader();
      const texture = loader.load(resolveTexture(FIGURE_SHEET), undefined, undefined, () => {
        this.frames = 1;
        texture.repeat.set(1, 1);
        texture.offset.set(0, 0);
        loader.load(resolveTexture(FIGURE_STILL), (still) => {
          this.figure.material.map = still;
          this.figure.material.needsUpdate = true;
        });
      });

      texture.colorSpace = THREE.SRGBColorSpace;
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      const padX = 0.0015;
      const padY = 0.003;
      texture.repeat.set(1 / FIGURE_COLS - padX * 2, 1 / FIGURE_ROWS - padY * 2);
      texture.offset.set(padX, 1 - 1 / FIGURE_ROWS + padY);

      const width = FIGURE_HEIGHT * (FIGURE_SIZE[0] / FIGURE_SIZE[1]);
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        alphaTest: 0.45,
        alphaToCoverage: false,
      });

      this.figure = new THREE.Mesh(
        new THREE.PlaneGeometry(width, FIGURE_HEIGHT),
        material
      );
      this.world.add(this.figure);
    }

    stepFigure() {
      if (this.frames < 2) return;

      this.frameTime += 0.016;
      if (this.frameTime < FIGURE_STEP) return;

      this.frameTime = 0;
      this.frame = (this.frame + 1) % this.frames;

      const col = this.frame % FIGURE_COLS;
      const row = Math.floor(this.frame / FIGURE_COLS);
      const offset = this.figure.material.map.offset;
      const padX = 0.0015;
      const padY = 0.003;

      offset.set(col / FIGURE_COLS + padX, 1 - (row + 1) / FIGURE_ROWS + padY);
    }

    setMode(mode) {
      this.mode = mode;
      this.hovered = null;
      this.drag = null;

      if (mode === 'spiral') {
        this.cardGroup.visible = true;
        this.grid.visible = true;
        this.figure.visible = true;
        this.figure.material.alphaTest = 0.45;
        this.figure.material.depthWrite = true;
        this.figure.material.needsUpdate = true;
        this.applyColors();
        return;
      }

      if (mode === 'contact') {
        this.cardGroup.visible = false;
        this.grid.visible = true;
        this.figure.visible = true;
        this.figure.material.alphaTest = 0.55;
        this.figure.material.depthWrite = false;
        this.figure.material.needsUpdate = true;
        this.figureHome.set(0, 0, 0);
        this.applyColors();
        return;
      }

      this.cardGroup.visible = false;
      this.figure.visible = false;
      this.canvas.style.cursor = 'default';
    }

    setLocked(locked) {
      this.locked = Boolean(locked);
      if (this.locked) {
        this.hovered = null;
        this.drag = null;
      }
    }

    setProjects(projects) {
      this.projects = projects;
      this.clearCards();

      const works = projects.length;
      this.slots = Math.max(24, works);
      this.round = Math.min(this.slots, Math.max(Math.ceil(works * 1.15), 13));
      this.textures = projects.map((project) => this.loadTexture(project.cover));

      const bgColor = this.dark ? 0x0a0a0a : 0xf3f2ed;

      for (let slot = 0; slot < this.slots; slot += 1) {
        const row = slot < this.slots / 2 ? slot : slot - this.slots;
        const placement = this.deal(row);
        const project = placement.work >= 0 ? projects[placement.work] : null;
        const size = cardSize(project ? project.aspect : 1.5);

        const material = new THREE.ShaderMaterial({
          vertexShader: cardVertexShader,
          fragmentShader: cardFragmentShader,
          side: THREE.DoubleSide,
          transparent: true,
          alphaToCoverage: true,
          uniforms: {
            uMap: { value: project ? this.textures[placement.work] : this.blankTexture() },
            uSize: { value: new THREE.Vector2(size.width, size.height) },
            uBackground: { value: new THREE.Color(bgColor) },
            uCenter: { value: this.distance },
            uHover: { value: 0 },
            uFade: { value: 0 },
            uHide: { value: 0 },
            uPress: { value: 0 },
            uBendH: { value: 0 },
            uBendV: { value: 0 },
            uTumble: { value: new THREE.Vector2() },
          },
        });

        const mesh = new THREE.Mesh(
          cardGeometry(size.width, size.height, CARD_RADIUS),
          material
        );
        mesh.userData.project = project;
        mesh.visible = Boolean(project);
        this.cardGroup.add(mesh);

        const last = slot === this.slots - 1;
        const shell = last && this.slots % 3 === 1 ? SHELLS[1] : SHELLS[slot % 3];

        this.cards.push({
          mesh,
          slot,
          work: placement.work,
          strand: placement.strand,
          shell,
          seed: Array.from({ length: 5 }, () => Math.random() * Math.PI * 2),
          hover: 0,
          press: 0,
        });
      }
    }

    deal(index) {
      const works = this.projects.length;
      const round = this.round;

      const lap = Math.floor(index / round);
      const place = index - lap * round;
      const work = Math.floor((place * works + round - 1) / round);
      const filled = work < works && Math.floor((work * round) / works) === place;

      return {
        work: filled ? work : -1,
        strand: wrapIndex(lap * works + work + (works % 2 ? 0 : lap), 4),
      };
    }

    blankTexture() {
      if (!this.blank) {
        const data = new Uint8Array([236, 236, 236, 255]);
        this.blank = new THREE.DataTexture(data, 1, 1);
        this.blank.colorSpace = THREE.SRGBColorSpace;
        this.blank.needsUpdate = true;
      }
      return this.blank;
    }

    loadTexture(source) {
      const texture = new THREE.TextureLoader().load(resolveTexture(source));
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      return texture;
    }

    clearCards() {
      this.cards.forEach((card) => {
        this.cardGroup.remove(card.mesh);
        card.mesh.geometry.dispose();
        card.mesh.material.dispose();
      });
      this.cards = [];
      this.textures = [];
    }

    applyColors() {
      if (this.mode === 'contact') {
        this.grid.material.uniforms.uColor.value.set(0x7fead0);
        this.grid.material.uniforms.uStrength.value = 0.055;
        return;
      }

      this.grid.material.uniforms.uColor.value.set(this.dark ? 0x7fead0 : 0x000000);
      this.grid.material.uniforms.uStrength.value = 0.09;

      this.cards.forEach((card) => {
        card.mesh.material.uniforms.uBackground.value.set(this.dark ? 0x0a0a0a : 0xf3f2ed);
      });
    }

    setTheme(dark) {
      this.dark = Boolean(dark);
      this.applyColors();
    }

    setWeightless(weightless) {
      this.floatTarget = weightless ? 1 : 0;
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize());

      window.addEventListener('pointermove', (event) => {
        this.pointerTarget.set(
          (event.clientX / window.innerWidth) * 2 - 1,
          -((event.clientY / window.innerHeight) * 2 - 1)
        );
      });

      window.addEventListener('pointerleave', () => {
        this.pointerTarget.set(0, 0);
      });

      window.addEventListener(
        'wheel',
        (event) => {
          if (this.mode !== 'spiral' || this.locked) return;
          this.scrollTarget += event.deltaY * 0.006;
        },
        { passive: true }
      );

      this.canvas.addEventListener('pointerdown', (event) => {
        if (this.mode === 'hidden' || this.locked) return;

        if (this.mode === 'spiral') {
          const card = this.pick(event);
          if (card && card.mesh.userData.project) {
            this.onPick(card.mesh.userData.project.slug);
            return;
          }
        }

        if (this.hitFigure(event)) {
          this.drag = {
            x: event.clientX,
            y: event.clientY,
            left: this.figureHome.x,
            up: this.figureHome.y,
          };
          this.canvas.setPointerCapture(event.pointerId);
        }
      });

      this.canvas.addEventListener('pointermove', (event) => {
        if (this.mode === 'hidden' || this.locked) {
          this.canvas.style.cursor = 'default';
          return;
        }

        if (this.drag) {
          const step = this.worldStep();
          this.figureHome.x = this.drag.left + (event.clientX - this.drag.x) * step;
          this.figureHome.y = this.drag.up - (event.clientY - this.drag.y) * step;
          return;
        }

        if (this.mode === 'spiral') {
          const prev = this.hovered;
          const card = this.pick(event);
          this.hovered = card;
          if (this.onHover && card !== prev && card) {
            this.onHover(card.mesh.userData.project);
          }
          this.canvas.style.cursor = card || this.hitFigure(event) ? 'grab' : 'default';
          return;
        }

        this.canvas.style.cursor = this.hitFigure(event) ? 'grab' : 'default';
      });

      const drop = (event) => {
        if (!this.drag) return;
        this.drag = null;
        this.canvas.releasePointerCapture(event.pointerId);
      };

      this.canvas.addEventListener('pointerup', drop);
      this.canvas.addEventListener('pointercancel', drop);
    }

    worldStep() {
      const height = window.innerHeight || 1;
      return (2 * Math.tan(THREE.MathUtils.degToRad(15)) * this.distance) / height;
    }

    pointerOn(event) {
      const bounds = this.canvas.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      const y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
      this.raycaster.setFromCamera({ x, y }, this.camera);
    }

    pick(event) {
      this.pointerOn(event);
      const hits = this.raycaster.intersectObjects(this.cardGroup.children, false);
      if (!hits.length) return null;

      return this.cards.find((card) => card.mesh === hits[0].object) || null;
    }

    hitFigure(event) {
      this.pointerOn(event);
      return this.raycaster.intersectObject(this.figure, false).length > 0;
    }

    resize() {
      const width = window.innerWidth;
      const height = window.innerHeight;

      if (!width || !height) return;

      const aspect = width / height;

      this.camera.aspect = aspect;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);

      const half = Math.tan(THREE.MathUtils.degToRad(15));
      const tall = FRAME_FIT / FRAME_COVER / (2 * half);
      const wide = (FRAME_FIT * 1.05) / aspect / (2 * half);
      this.distance = Math.max(tall, wide);
      this.camera.position.z = this.distance;

      this.cards.forEach((card) => {
        card.mesh.material.uniforms.uCenter.value = this.distance;
      });

      this.viewWidth = width;
      this.viewHeight = height;
    }

    update() {
      if (this.mode === 'hidden') return;

      if (this.viewWidth !== window.innerWidth || this.viewHeight !== window.innerHeight) {
        this.resize();
      }

      this.time += 0.016;
      this.scroll += (this.scrollTarget - this.scroll) * 0.08;
      this.turn += (this.scroll - this.turn) * 0.08;
      this.float += (this.floatTarget - this.float) * 0.06;
      this.pointer.lerp(this.pointerTarget, 0.05);

      this.grid.material.uniforms.uScroll.value = this.scroll;

      this.camera.position.set(this.pointer.x * 0.72, this.pointer.y * 0.43, this.distance);
      this.camera.lookAt(0, 0, 0);

      this.stepFigure();
      if (this.mode === 'spiral') {
        this.layoutCards();
      }
      this.layoutFigure();

      this.renderer.render(this.world, this.camera);
    }

    layoutFigure() {
      const sway = Math.sin(this.time * 0.3) * 0.08;
      let lift = 0;

      if (this.mode === 'spiral' && this.slots) {
        const half = this.slots / 2;
        const row = wrapIndex(-this.scroll + half, this.slots) - half;
        lift = Math.max(-1, Math.min(1, -row * ROW_GAP * 0.22));
      } else if (this.mode === 'contact') {
        lift = Math.sin(this.time * 1.1) * 0.14;
      }

      this.figure.rotation.set(0, 0, sway);
      this.figure.position.set(
        this.figureHome.x,
        this.figureHome.y + lift,
        FIGURE_RADIUS
      );
    }

    layoutCards() {
      if (!this.cards.length) return;

      const half = this.slots / 2;

      this.cards.forEach((card) => {
        const row = wrapIndex(card.slot - this.scroll + half, this.slots) - half;
        const virtual = Math.round(this.scroll + row);
        const placement = this.deal(virtual);
        const project = placement.work >= 0 ? this.projects[placement.work] : null;

        if (placement.work !== card.work) {
          card.work = placement.work;
          card.mesh.userData.project = project;
          card.mesh.material.uniforms.uMap.value = project
            ? this.textures[placement.work]
            : this.blankTexture();
          card.mesh.visible = Boolean(project);
        }

        const angle =
          row * CARD_ANGLE +
          placement.strand * STRAND_ANGLE +
          CARD_ANGLE * this.scroll -
          SPIRAL_ANGLE * this.turn;

        let x = Math.sin(angle) * CARD_RADIUS;
        let y = -row * ROW_GAP;
        let z = Math.cos(angle) * CARD_RADIUS;

        const drift = card.seed;
        const reach = (card.shell + Math.sin(this.time * 0.11 + drift[1]) * NUDGE) * this.float;
        const side = Math.sin(this.time * 0.13 + drift[0]) * FOLD * this.float;

        x += Math.sin(angle) * reach + Math.cos(angle) * side;
        y += Math.sin(this.time * 0.09 + drift[2]) * FLOAT * this.float;
        z += Math.cos(angle) * reach - Math.sin(angle) * side;

        card.mesh.rotation.set(0, angle, 0, 'YXZ');
        this.offset.set(0, 0, CARD_RADIUS).applyEuler(card.mesh.rotation);
        card.mesh.position.set(x - this.offset.x, y - this.offset.y, z - this.offset.z);

        const fade = smoothStep(Math.abs(row), half - 1.6, half - 0.3);
        const hovered = this.hovered === card;
        card.hover += ((hovered ? 1 : 0) - card.hover) * 0.15;
        card.press += ((hovered ? 1 : 0) - card.press) * 0.15;

        const uniforms = card.mesh.material.uniforms;
        uniforms.uHover.value = card.hover;
        uniforms.uPress.value = card.press;
        uniforms.uFade.value = fade;
        uniforms.uTumble.value.set(
          (drift[3] / Math.PI - 1) * REST_TUMBLE[0] +
            Math.sin(this.time * 0.21 + drift[3]) * TUMBLE[0] * this.float,
          (drift[4] / Math.PI - 1) * REST_TUMBLE[1] +
            Math.cos(this.time * 0.17 + drift[4]) * TUMBLE[1] * this.float
        );
      });
    }
  }

  global.SpiralScene = Scene;
})(window);
