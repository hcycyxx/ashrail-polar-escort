"""Offline helper functions for the save and touchscreen acceptance scripts."""
import json,sys,time,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
D=Path(__file__).resolve().parent.parent
file=(D/'deliver/烬轨_极夜护航.html').as_uri()
out=D/'proof'
out.mkdir(exist_ok=True)
probe="""
Date.now=()=>55071;
document.addEventListener("DOMContentLoaded",()=>{
 const t=ASH.Game.prototype.tick;
 ASH.Game.prototype.tick=function(){window.gameUnderTest=this;return t.call(this)}
});
window.countRAF=0;
"""
over="""
let tNow=0;
window.requestAnimationFrame=fn=>{window.nextStep=fn;return 1};
window.advance=(ms=150)=>{tNow+=ms;window.nextStep(tNow); if(++countRAF%16===0)document.querySelector("canvas").getContext("2d").getImageData(707,332,1,1)};
window.clickA=act=>{
  let b=gameUnderTest.buttons.find(v=>v.act===act);
  if(!b)throw Error('button not present: '+act+': '+JSON.stringify(gameUnderTest.buttons.map(v=>v.act)));
  ptr('down',b.x+b.w/2,b.y+b.h/2);ptr('up',b.x+b.w/2,b.y+b.h/2)
};
window.ptr=(what,x,y,id=1)=>{
 let q=document.querySelector('canvas'),r=q.getBoundingClientRect();
 q.dispatchEvent(new PointerEvent('pointer'+what,{pointerType:'touch',pointerId:id,button:0,buttons:1,bubbles:true,cancelable:true,clientX:r.left+x*r.width/1920,clientY:r.top+y*r.height/1080}))
};
window.keyA=(code,up=false)=>{window.dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code,bubbles:true,cancelable:true}))};
"""
def photo(page,name):
 import base64
 (out/(name+'.jpg')).write_bytes(base64.b64decode(page.evaluate("""document.querySelector('canvas').toDataURL('image/jpeg',.89).split(',')[1]""")))
 im=Image.open(out/(name+'.jpg'))
 im.thumbnail((800,450));im.save(out/(name+'_sm.jpg'),quality=88)
