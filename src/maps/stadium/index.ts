import * as THREE from 'three';
import { buildRails, buildRoad } from '../road';
import { buildPlanks } from '../shortcuts';
import { grass } from '../textures';
import { routeCount } from '../track';
import { add } from '../world';
import { buildScenery } from './scenery';
import { buildSky } from './sky';

function buildGround(): void {
  const map = grass();
  map.repeat.set(90, 70);
  const ground = add(new THREE.Mesh(new THREE.PlaneGeometry(1300, 1000).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map })));
  ground.position.y = -0.05;
  ground.receiveShadow = true;
}

/** Forest raceway under a blue sky. */
export function buildStadium(): void {
  buildSky();
  buildGround();
  buildRoad();
  buildRails('#8d8890', '#5d5450');
  for (let i = 1; i < routeCount(); i++) buildPlanks(i);
  buildScenery();
}
