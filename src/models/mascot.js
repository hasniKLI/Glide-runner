import * as THREE from 'three';
import { HATS, SKINS } from '../game/constants.js';

function mat(color, extras = {}) {
  return new THREE.MeshLambertMaterial({ color, ...extras });
}

export function createMascot(skinState) {
  const skin = SKINS.find((s) => s.id === skinState.color) || SKINS[0];
  const group = new THREE.Group();
  group.name = 'mascot';

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), mat(skin.color));
  body.scale.set(1, 1.08, 0.95);
  body.position.y = 0.78;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), mat(skin.belly));
  belly.position.set(0, 0.62, 0.28);
  belly.scale.set(1, 0.9, 0.55);
  group.add(belly);

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mat(0x101826)
  );
  visor.rotation.x = Math.PI * 0.52;
  visor.position.set(0, 0.94, 0.42);
  visor.scale.set(1.02, 0.62, 0.55);
  group.add(visor);

  const eyeMat = mat(0xe8fbff);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), eyeMat);
  const eyeR = eyeL.clone();
  eyeL.position.set(-0.13, 0.94, 0.58);
  eyeR.position.set(0.13, 0.94, 0.58);
  group.add(eyeL, eyeR);

  const armL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(skin.color));
  const armR = armL.clone();
  armL.position.set(-0.62, 0.7, 0.05);
  armR.position.set(0.62, 0.7, 0.05);
  group.add(armL, armR);

  const skiMat = mat(0xff4fd8);
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 16),
    new THREE.MeshBasicMaterial({ color: 0x8aa0b4, transparent: true, opacity: 0.35 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const skiL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 1.35), skiMat);
  const skiR = skiL.clone();
  skiL.position.set(-0.22, 0.06, 0.08);
  skiR.position.set(0.22, 0.06, 0.08);
  group.add(skiL, skiR);

  const hat = createHat(skinState.hat);
  hat.position.y = 1.38;
  group.add(hat);

  const snowball = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 12), mat(0xf4fbff));
  snowball.position.y = 0.72;
  snowball.visible = false;
  group.add(snowball);

  const stars = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), mat(0xffd56a));
    stars.add(star);
  }
  stars.visible = false;
  stars.position.y = 1.7;
  group.add(stars);

  group.userData = { body, belly, visor, armL, armR, hat, snowball, stars, skiL, skiR };
  return group;
}

export function createHat(hatId) {
  const hat = new THREE.Group();
  hat.name = 'hat';
  if (hatId === 'bonnet') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(0xff4f6d));
    cap.position.y = 0.02;
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.07, 8, 16), mat(0xffd0dc));
    brim.rotation.x = Math.PI / 2;
    brim.position.y = -0.08;
    hat.add(cap, brim);
  } else if (hatId === 'casque') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), mat(0x2a3348));
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 16), mat(0x7af0ff));
    stripe.rotation.x = Math.PI / 2;
    hat.add(shell, stripe);
  } else if (hatId === 'pompom') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(0x3d7cff));
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), mat(0xffffff));
    pom.position.y = 0.38;
    hat.add(cap, pom);
  }
  hat.visible = HATS.some((h) => h.id === hatId) && hatId !== 'none';
  return hat;
}

export function applyMascotPose(mascot, player, time) {
  const { body, armL, armR, snowball, stars, hat, skiL, skiR } = mascot.userData;
  const rolling = player.mode === 'snowball' || player.mode === 'explode';
  body.visible = !rolling;
  mascot.userData.belly.visible = !rolling;
  mascot.userData.visor.visible = !rolling;
  armL.visible = !rolling;
  armR.visible = !rolling;
  hat.visible = !rolling && hat.children.length > 0;
  skiL.visible = !rolling && player.mode !== 'boost';
  skiR.visible = !rolling && player.mode !== 'boost';
  snowball.visible = rolling;
  stars.visible = player.mode === 'dizzy';

  if (rolling) {
    snowball.rotation.x -= player.speed * 0.08;
    snowball.scale.setScalar(player.mode === 'explode' ? 1.15 + Math.sin(time * 30) * 0.2 : 1);
  } else {
    const bob = Math.sin(time * 10) * 0.04;
    body.position.y = 0.78 + bob + player.y;
    mascot.userData.belly.position.y = 0.62 + bob + player.y;
    mascot.userData.visor.position.y = 0.92 + bob + player.y;
    armL.position.y = 0.7 + bob + player.y;
    armR.position.y = 0.7 + bob + player.y;
    hat.position.y = 1.38 + bob + player.y;
    mascot.rotation.z = THREE.MathUtils.lerp(mascot.rotation.z, -player.lean * 0.35, 0.2);
    mascot.rotation.x = player.mode === 'jump' ? -0.18 : 0.08;
  }

  if (player.mode === 'dizzy') {
    stars.children.forEach((star, i) => {
      const a = time * 6 + (i * Math.PI * 2) / 3;
      star.position.set(Math.cos(a) * 0.45, Math.sin(time * 8 + i) * 0.08, Math.sin(a) * 0.45);
    });
    mascot.rotation.z = Math.sin(time * 14) * 0.25;
  }
}

export function createSnowmobile(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.38, 1.7), mat(color));
  body.position.y = 0.38;
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.5), mat(0x1b2233));
  nose.position.set(0, 0.42, 0.85);
  const skiL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 1.9), mat(0xdde7f2));
  const skiR = skiL.clone();
  skiL.position.set(-0.38, 0.08, 0.1);
  skiR.position.set(0.38, 0.08, 0.1);
  g.add(body, nose, skiL, skiR);
  g.visible = false;
  return g;
}
