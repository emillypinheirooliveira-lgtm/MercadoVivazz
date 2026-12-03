import {clearSegment,distance,route} from './navigation.js';

export class DemoDriver{
  reset(){
    this.target=null;
    this.points=[];
    this.index=0;
  }

  update(session){
    const {position,target}=session;
    const radius=session.hasCart?.53:.32;
    if(this.target!==target){
      this.target=target;
      this.points=route(position,target,radius).slice(1);
      this.index=0;
    }
    if(distance(position,target)<1.13)return {interact:true};
    if(clearSegment(position,target,radius))return {point:target};
    while(this.index<this.points.length&&distance(position,this.points[this.index])<.08)this.index++;
    for(let i=this.points.length-1;i>=this.index;i--){
      if(clearSegment(position,this.points[i],radius)){
        this.index=i;
        return {point:this.points[i]};
      }
    }
    return {};
  }
}
