import { buildRoad } from '../road';
import { buildBorders } from './banks';
import { buildGround, layBeds, snowCover } from './ground';
import { buildProps } from './props';
import { curbStones, icyAsphalt } from './surfaces';
import { buildTown } from './town';
import { buildTunnel } from './tunnel';
import { buildSky, buildSnowfall } from './weather';

/** Evening street of a big city under snow; the cars are toys on it. */
export function buildStreet(): Promise<void> {
  layBeds();
  buildSky();
  buildSnowfall();
  const snow = snowCover();
  buildGround(snow);
  buildRoad({ asphalt: icyAsphalt, curb: curbStones });
  buildTunnel(snow);
  buildBorders(snow);
  buildTown();
  return buildProps();
}
