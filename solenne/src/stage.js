// Renderer, studio lighting and the corona. Reads one plain state object every frame.
import * as THREE from 'three';
import { buildHeadphone, FINISHES } from './headphone.js';

const FOV = 26, DIST = 16;

export function createStage(canvas, S) {
  const small = matchMedia('(max-width: 760px)').matches;
  const lite = small || (navigator.hardwareConcurrency || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  camera.position.z = DIST;

  /* Studio: a dark room with long strip lights, baked into reflections */
  {
    const room = new THREE.Scene();
    room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0b0b0c, side: THREE.BackSide })));
    const box = (x, y, z, w, h, power, tint = '#ffffff') => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    };
    box(0, 11, 1, 12, 5, 7);                 // overhead bank
    box(-11, 2, 4, 2.2, 13, 12);             // tall strip, camera left
    box(11, 1, 3, 1.4, 13, 9, '#ffe9cf');    // tall strip, camera right
    box(-7, 3, -10, 3, 11, 9, '#dfeaff');    // back left
    box(8, 4, -9, 2, 11, 10, '#ffd9a8');     // back right
    box(3, 3, 13, 5, 2.5, 2.2);              // soft fill near camera
    box(0, -11, 3, 14, 3, 1.1);              // floor bounce
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(room, 0.015).texture;
    pm.dispose();
  }

  const key = new THREE.SpotLight('#fff3e2', 0, 40, 0.42, 0.7, 0);
  key.position.set(-6, 9, 9); key.castShadow = !lite;
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0002; key.shadow.normalBias = 0.02;
  key.shadow.camera.near = 4; key.shadow.camera.far = 28;
  const rimL = new THREE.DirectionalLight('#ffb45e', 0); rimL.position.set(-7, 3, -6);
  const rimR = new THREE.DirectionalLight('#ff8a3a', 0); rimR.position.set(7, 4, -7);
  const amb = new THREE.HemisphereLight('#ffffff', '#ffffff', 0);
  scene.add(key, key.target, rimL, rimR, amb);

  const hp = buildHeadphone({ lite });
  const poser = new THREE.Group();   // scroll pose
  const tilter = new THREE.Group();  // pointer tilt
  poser.rotation.order = 'ZXY';
  poser.add(hp.object); tilter.add(poser); scene.add(tilter);
  hp.paint(FINISHES.umbra);

  /* Soft contact shadow under the floating product */
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uA: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float uA; void main(){ float d=length(vUv-.5)*2.; float a=pow(smoothstep(1.,0.,d),2.2); gl_FragColor=vec4(0.,0.,0.,a*uA); }',
  }));
  shadow.renderOrder = -1; scene.add(shadow);

  /* Corona: drawn in screen space around whatever is covering the light */
  const cu = {
    uC: { value: new THREE.Vector2() }, uR: { value: 0.4 }, uAspect: { value: 1 }, uI: { value: 0 }, uT: { value: 0 },
    uDiamond: { value: 0 }, uCrescent: { value: 0 }, uTint: { value: new THREE.Color('#ffb65c') },
  };
  const corona = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    // Not flagged transparent: it must be drawn before the product, not over it.
    uniforms: cu, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `
      varying vec2 vP; uniform vec2 uC; uniform float uR,uAspect,uI,uT,uDiamond,uCrescent; uniform vec3 uTint;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fbm(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5; } return s; }
      void main(){
        vec2 p=(vP-uC)*vec2(uAspect,1.);
        float r=length(p), d=r-uR, k=max(d,0.)/uR;
        vec2 dir=p/max(r,1e-4);
        // Streamers: noise sampled around the circle so there is no seam
        float rays=fbm(dir*3.1+vec2(uT*.03,-uT*.02)+k*.25);
        float fine=fbm(dir*13.+vec2(-uT*.05,uT*.04)+k*.6);
        float reach=mix(1.5,6.5,1.-smoothstep(.25,.72,rays));
        float glow=exp(-k*reach*1.15)*(.35+.85*rays)*(.72+.5*fine);
        float limb=exp(-k*46.)*1.5;
        float haze=exp(-k*1.5)*.13;
        // One side brighter: a sun that is only just hidden
        float side=mix(1., smoothstep(-.35,1.,dot(dir,normalize(vec2(.85,-.53)))), uCrescent);
        float edge=smoothstep(-.004,.004,d);
        vec3 hot=vec3(1.,.97,.9);
        vec3 col=mix(uTint,hot,clamp(glow*1.1,0.,1.))*glow+hot*limb*side+uTint*haze;
        col*=mix(1.,.25+side*1.1,uCrescent);
        col*=edge*uI;
        // Diamond ring
        vec2 q=p-uR*normalize(vec2(.72,.69));
        float q2=length(q);
        float star=.0016/(q2*q2+.0012)+.004/(abs(q.y)+.012)*exp(-abs(q.x)*3.)*.9+.0025/(abs(q.x)+.012)*exp(-abs(q.y)*5.);
        col+=hot*star*uDiamond;
        col+=(h(gl_FragCoord.xy+fract(uT))-.5)/170.*step(.001,uI);
        gl_FragColor=vec4(max(col,0.),0.);
      }`,
  }));
  corona.frustumCulled = false; corona.renderOrder = -2; scene.add(corona);

  /* ---------- sizing ---------- */
  let W = 1, H = 1, dpr = 1, quality = 1;
  function resize() {
    W = innerWidth; H = canvas.clientHeight || innerHeight;
    dpr = Math.min(devicePixelRatio || 1, lite ? 2 : 1.8) * quality;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    cu.uAspect.value = W / H;
  }

  /* ---------- frame ---------- */
  const v = new THREE.Vector3(), e = new THREE.Vector3(), tilt = { x: 0, y: 0 };
  const viewH = 2 * DIST * Math.tan((FOV * Math.PI) / 360);
  let finish = FINISHES.umbra;

  function render(time, pointer, spin, dt) {
    const ease = 1 - Math.exp(-dt * 4);
    tilt.x += (pointer.y * 0.13 - tilt.x) * ease;
    tilt.y += (pointer.x * 0.22 - tilt.y) * ease;
    tilter.rotation.set(tilt.x * S.tilt, tilt.y * S.tilt, 0);

    const bob = Math.sin(time * 0.9) * 0.05 * S.float;
    poser.position.set(S.x, S.y + bob, 0);
    poser.rotation.set(S.rx + Math.sin(time * 0.6) * 0.012 * S.float, S.ry + spin + Math.sin(time * 0.45) * 0.035 * S.float, S.rz);
    poser.scale.setScalar(S.s);
    hp.explode(S.explode);
    hp.paint(finish, 1 - Math.exp(-dt * 5));

    scene.environmentIntensity = S.env * S.intro;
    scene.environmentRotation.y = S.envR + tilt.y * 0.6;
    key.intensity = S.key * S.intro; key.position.x = -6 + pointer.x * 3;
    rimL.intensity = S.rim * S.intro; rimR.intensity = S.rim * 1.2 * S.intro;
    amb.intensity = S.amb * S.intro;
    amb.color.setRGB(S.ar, S.ag, S.ab); amb.groundColor.copy(amb.color).multiplyScalar(0.8);
    hp.halo.uPower.value = S.halo; hp.halo.uArc.value = S.arc;

    shadow.visible = S.shadow > 0.002;
    shadow.material.uniforms.uA.value = S.shadow;
    shadow.position.set(S.x, -viewH * 0.455, 0);
    shadow.scale.set(5.4 * S.s * (1 + bob * 0.6), 0.62 * S.s, 1);

    corona.visible = S.corona > 0.002 || S.diamond > 0.002;
    if (corona.visible) {
      scene.updateMatrixWorld();
      cu.uT.value = time; cu.uI.value = S.corona; cu.uDiamond.value = S.diamond; cu.uCrescent.value = S.crescent;
      // Track the cup during totality, a fixed sun in the finale.
      v.set(hp.cupX, hp.cupY, 0); hp.object.localToWorld(v);
      const near = DIST - v.z; v.project(camera);
      const cupR = (1.028 * S.s) / (near * Math.tan((FOV * Math.PI) / 360));
      cu.uC.value.set(THREE.MathUtils.lerp(v.x, S.sunX, S.free), THREE.MathUtils.lerp(v.y, S.sunY, S.free));
      cu.uR.value = THREE.MathUtils.lerp(cupR, S.sunR, S.free);
    }
    renderer.render(scene, camera);
  }

  // Screen position of a part of the open cup, in CSS pixels.
  function locate(name, out) {
    e.set(0, 0, 0); hp.parts[name].localToWorld(e); e.project(camera);
    out.x = (e.x * 0.5 + 0.5) * W; out.y = (-e.y * 0.5 + 0.5) * H;
    // Radius on screen, for attaching a leader line to the edge
    out.r = ((({ dome: 0.75, coil: 0.35, magnet: 0.74, cell: 0.7, board: 0.78, cushion: 1.03, shell: 1.03, halo: 0.93, cap: 0.88 })[name]) * S.s * H) / viewH;
    return out;
  }

  resize();
  return {
    render, resize, locate, viewH, renderer,
    setGlow(c) { cu.uTint.value.set(c); rimL.color.set(c); rimR.color.set(c).multiply(new THREE.Color('#ffc3a0')); },
    setFinish(f, now) { finish = f; if (now) hp.paint(f, 1); },
    compile: () => renderer.compileAsync ? renderer.compileAsync(scene, camera) : Promise.resolve(),
    lower() { if (quality > 0.75) { quality -= 0.15; resize(); return true; } return false; },
  };
}
