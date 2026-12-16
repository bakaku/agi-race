// Experiment 003. The arm is never passed to the game engine.
const Warning003=(()=>{
 const seeds=[100134,100140],dt=.19,ticks=200;
 const options=()=>({level:1,ch:'surface',tech:{},perks:[],founder:'f0',diff:1,
   mod:'calm',boss:false,rivals:[1,4,11],locked:['r2','r10','r5','r8','k5']});
 function observer(arm,emit){
   let count=0,start=null,due=null,done=false,invalid=null,manual=0,other=0;
   function finish(s,reason){
     if(done)return;
     done=true;
     const duration=start===null?0:Math.round((s.t-start)/dt);
     const exclusion=reason||invalid||(duration===ticks?null:'incomplete');
     emit('window_end',{valid:!exclusion,exclusion,duration,manual,other});
   }
   return {
     tick(s){
       if(done)return;
       const r=s.rv[0];
       for(const x of s.news||[]){
         if(x.type!=='rrel')continue;
         if(x.r!==0){if(start!==null)other++;continue}
         count++;
         if(count===1){
           const length=Math.ceil(r.at/dt);
           due=s.t+length*dt;
           if(length<ticks)invalid='short_cycle';
           emit('target_scheduled',{at:r.at,due,rival:r.name});
         }else if(count===2){finish(s);return}
       }
       if(count===1){
         const left=Math.ceil((r.at-r.el)/dt);
         if(!invalid&&Math.abs(s.t+left*dt-due)>.001)invalid='schedule_changed';
         if(start===null&&!invalid&&left===ticks){
           start=s.t;
           emit('window_start',{due,pend:s.pend,p:s.p,hold:s.hold,canRelease:s.pend>.01});
         }
       }
       if(s.over)finish(s,'ended_early')
     },
     release(){if(start!==null&&!done)manual++},
     abort(s){finish(s,'abandoned')},
     get active(){return start!==null&&!done},
     seconds(s){return arm==='B'&&this.active?Math.ceil((due-s.t)/3.8-1e-8):null}
   }
 }
 return {seeds,dt,options,observer}
})();
if(typeof module!=='undefined')module.exports=Warning003;
