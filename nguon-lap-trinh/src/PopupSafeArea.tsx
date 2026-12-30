import {useEffect} from 'react';
import {useMap} from 'react-leaflet';
import L from 'leaflet';

/** Keep pin details fully inside the free map area. On phones the upper
 *  toolbar folds away while the popup is open; desktop keeps it visible. */
export function PopupSafeArea(){
 const map=useMap();
 useEffect(()=>{
  let popup:L.Popup|null=null,frame=0,observer:ResizeObserver|null=null;
  const fit=()=>{
   if(!popup||!map.hasLayer(popup))return;
   const element=popup.getElement();if(!element)return;
   const mapEl=map.getContainer(),canvas=mapEl.closest('.map-canvas'),workspace=mapEl.closest('.planner-workspace'),r=mapEl.getBoundingClientRect();
   if(!canvas||r.width<1||r.height<1)return;
   let left=r.left+12,right=r.right-12,top=r.top+12,bottom=r.bottom-(window.innerWidth<=900?50:24);
   const visible=(e:Element|null):e is HTMLElement=>!!e&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';
   const overlaps=(p:DOMRect)=>p.bottom>r.top&&p.top<r.bottom&&p.right>r.left&&p.left<r.right;
   for(const [selector,side] of [['.days-panel','left'],['.places-panel','right']] as const){
    const panel=workspace?.querySelector(selector)||null;
    if(visible(panel)){const p=panel.getBoundingClientRect();if(overlaps(p)){if(side==='left')left=Math.max(left,p.right+15);else right=Math.min(right,p.left-15)}}
   }
   const stack=canvas.querySelector('.map-top-stack');
   if(visible(stack)){const b=stack.getBoundingClientRect();if(overlaps(b))top=Math.max(top,b.bottom+12)}
   const zoom=canvas.querySelector('.leaflet-control-zoom');
   if(visible(zoom)){const b=zoom.getBoundingClientRect();if(overlaps(b))left=Math.max(left,b.right+8)}
   const gps=canvas.querySelector('.map-gps-shortcut');
   if(visible(gps)){const b=gps.getBoundingClientRect();if(overlaps(b))left=Math.max(left,b.right+8)}
   const maxWidth=Math.max(160,Math.min(350,Math.floor(right-left-40)));
   const maxHeight=Math.max(100,Math.min(285,Math.floor(bottom-top-65)));
   const minWidth=Math.min(220,maxWidth);
   if(popup.options.maxWidth!==maxWidth||popup.options.maxHeight!==maxHeight||popup.options.minWidth!==minWidth){popup.options.maxWidth=maxWidth;popup.options.maxHeight=maxHeight;popup.options.minWidth=minWidth;popup.update()}
   const content=element.querySelector<HTMLElement>(".leaflet-popup-content");if(content){content.style.maxHeight=maxHeight+"px";content.style.overflowY="auto";content.style.overscrollBehavior="contain"} const b=element.getBoundingClientRect();
   const dx=b.left<left?b.left-left:b.right>right?b.right-right:0;
   const dy=b.top<top?b.top-top:b.bottom>bottom?b.bottom-bottom:0;
   if(Math.abs(dx)>1||Math.abs(dy)>1)map.panBy([Math.round(dx),Math.round(dy)],{animate:false});
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(fit)})};
  const closed=()=>{cancelAnimationFrame(frame);observer?.disconnect();observer=null;popup=null};
  const opened=(e:L.PopupEvent)=>{closed();popup=e.popup;const el=popup.getElement();if(el){observer=new ResizeObserver(schedule);observer.observe(el)}schedule()};
  map.on('popupopen',opened);map.on('popupclose',closed);map.on('resize zoomend',schedule);
  return()=>{map.off('popupopen',opened);map.off('popupclose',closed);map.off('resize zoomend',schedule);closed()};
 },[map]);
 return null
}
