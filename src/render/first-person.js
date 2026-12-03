import {free} from '../simulation/navigation.js';

export const eyeHeight=1.66;
export const verticalFov=76;
export const neutralPitch=-.11;
export const cartEyeOffset=1.42;

export function limitPitch(pitch,hasCart){
  return Math.max(hasCart?-.44:-.92,Math.min(hasCart?.09:.75,pitch));
}

export function viewMovement(yaw,forward,right){
  return [Math.sin(yaw)*forward-Math.cos(yaw)*right,
    Math.cos(yaw)*forward+Math.sin(yaw)*right];
}

export function eyePosition(position,yaw,hasCart){
  if(!hasCart)return position;
  const [x,z]=viewMovement(yaw,-1,0);
  let clear=position;
  for(let i=1;i<=16;i++){
    const offset=cartEyeOffset*i/16;
    const next={x:position.x+x*offset,z:position.z+z*offset};
    if(!free(next.x,next.z,.24))break;
    clear=next;
  }
  return clear;
}
