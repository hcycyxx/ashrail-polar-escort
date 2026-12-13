// Original procedural score: 120 BPM in E minor. Emits only after first browser input.
function Device(){
 let ac=null,out,nz,lead=0,step=0,last={},mute=false;
 function wake(){
   if(!ac){
    try{ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.58;out.connect(ac.destination);
    nz=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let a=nz.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1;
    }catch(e){return}
   }
   if(ac.state!=='running')ac.resume().catch(()=>{});
 }
 function tone(at,f,end,d,v,w='sine',p=0,attack=.009){
    if(!ac||mute)return;
    let a=ac.createGain(),o=ac.createOscillator();
    a.gain.setValueAtTime(.0001,at);a.gain.exponentialRampToValueAtTime(v,at+attack);a.gain.exponentialRampToValueAtTime(.0001,at+d);
    o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+d);o.type=w;o.connect(a);
    if(p&&ac.createStereoPanner){let pan=ac.createStereoPanner();pan.pan.value=Math.min(1,Math.max(-1,p));a.connect(pan);pan.connect(out)}
    else a.connect(out);
    o.start(at);o.stop(at+d+.02)
 }
 function rush(at,x,y,d,v){
    if(!ac||mute)return;
    const a=ac.createGain(),o=ac.createBufferSource(),b=ac.createBiquadFilter();
    b.type='lowpass';b.frequency.setValueAtTime(x,at);b.frequency.exponentialRampToValueAtTime(y,at+d);
    a.gain.setValueAtTime(v,at);a.gain.exponentialRampToValueAtTime(.0001,at+d);
    o.buffer=nz;o.connect(b);b.connect(a);a.connect(out);o.start(at);o.stop(at+Math.min(.985,d))
 }
 function sound(k,p,v=1){
   if(!ac||mute)return;
   let a=ac.currentTime;
   if(a<(last[k]||0))return;
   last[k]=a+({get:.119,break:.081,fire:.068}[k]||.04);
   if(k==='signal'){for(let i=0;i<3;i++)tone(a+i*.124,i===1?733.9:493.89,i===1?733.9:493.89,.312,.11,'sine',p)}
   if(k==='link'){for(let i=0;i<5;i++){let f=329.63*2**([0,7,12,16,19][i]/12);tone(a+i*.088,f,f,.92,.115,'triangle',p)}}
   if(k==='parry'){tone(a,580,1479,.251,.21,'sine',p,.002);rush(a,7770,917,.119,.14)}
   if(k==='scan'){tone(a,630,139,.515,.126,'triangle',p,.006);rush(a,1856,227,.339,.145)}
   if(k==='ui'||k==='get')tone(a,k==='ui'?791:1232,k==='ui'?533:1631,.112,k==='ui'?.108:.036,'sine',p);
   if(k==='fire'){tone(a,742,121,.074,.107*v,'triangle',p,.001);rush(a,4310,485,.048,.068*v)}
   if(k==='load'){tone(a,99,359,.139,.116*v,'sine',p,.033);rush(a,372,3132,.117,.09*v)}
   if(k==='heavy'){
     tone(a,254,43,.228,.273*v,'sine',p,.001);tone(a+.005,122,41,.3,.14*v,'triangle',p,.002);
     rush(a,5370,181,.158,.16*v)
   }
   if(k==='slam'){tone(a,172,41,.25,.164*v,'sine',p,.001);rush(a,1740,94,.235,.143*v)}
   if(k==='tune'){tone(a,329,989,.217,.069*v,'sine',p,.071);tone(a,658,1978,.179,.04*v,'triangle',p,.059)}
   if(k==='beam'){tone(a,1585,339,.165,.138*v,'triangle',p,.001);tone(a,660,77,.22,.11*v,'sine',p,.002);rush(a,5712,2029,.12,.055*v)}
   if(k==='zap')tone(a,680,95,.137,.107*v,'triangle',p,.002);
   if(k==='sweep'){tone(a,659,1320,.146,.036,'sine',p);tone(a+.043,988,1976,.12,.036,'sine',p)}
   if(k==='awaken')for(let i=0;i<6;i++){let h=220*2**([0,7,12,16,19,24][i]/12);tone(a+.096*i,h*.8,h,.84,.085,'triangle',.3*sin(i))}
   if(['break','hurt','low','boom','emp','lose'].includes(k)){
      let q=k==='break'?.41:k==='emp'?1.81:.91;
      tone(a,149,32,.43*q,.247*q,'sine',p,.002);
      rush(a,3283,131,.66*q,.29*q);
      if(k==='emp')tone(a,72,669,1.07,.169,'triangle',p,.075)
   }
   if(k==='dash'||k==='veil'){rush(a,3885,413,.44,.25);tone(a,140,769,.23,.136,'sine',p)}
   if(k==='alarm'||k==='warn'||k==='low')for(let i=0;i<2;i++)tone(a+i*.18,370,251,.168,.163,'triangle');
   if(['start','offer','win','level'].includes(k))for(let i=0;i<(k==='win'?8:4);i++){let f=329.63*2**(([0,3,7,12,15,19,22,24][i])/12);tone(a+.078*i,f,f,.767,.124,'triangle',.23)}
 }
 function tick(g){
   if(!ac)return;mute=g.meta.mute;out.gain.setTargetAtTime(mute?0:.54,ac.currentTime,.023);
   if(mute||ac.state!=='running')return;
   if(lead<ac.currentTime-.12)lead=ac.currentTime;
   while(lead<ac.currentTime+.18){
     let at=lead,n=step%16,b=Math.floor(step/16)%8,active=g.mode==='play',z=active?g.stage:0,root=(z===3?[36,40,45,43,36,38,43,47]:[40,36,43,38,40,36,45,38])[b];
     let hz=v=>440*2**((v-69)/12),f=hz(root);
     if(z===3&&n%4===2){let h=hz(root+24+[4,7,12,11][(n-2)/4]);tone(at,h,h,.88,.07,'sine',.41);tone(at+.119,h/2,h/2,1.2,.051,'triangle',-.47)}
     if(!n)for(let i of [0,7,12,19])tone(at,hz(root+i),hz(root+i)*1.0003,2.91,.055,i<8?'triangle':'sine',i%3/3-.5,.36);
     if(active&&n%4===0){tone(at,155,34,.32,.27,'sine',0,.003);if(n%8===4)rush(at,4007,441,.17,.115)}
     if(active&&n%2===1)rush(at,11942,2803,.061,.023);
     if(active&&[0,3,6,8,11,14].includes(n))tone(at,f/2,f/2,.33,.124,'triangle',-.02,.005);
     if(n%4===0||active&&n%2===0||z===2&&n%3===0){
       let key=[0,7,12,19,14,7,19,7,0,7,12,24,19,7,14,7][n]+12,m=hz(root+key);
       tone(at,m,m*.999,.59,.039,'triangle',Math.sin(step)*.59,.018);tone(at+.217,m,m,.76,.012,'sine',-.23,.021)
     }
     lead+=.125;step++
   }
 }
 return {wake,sound,tick,nap(){if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}}
}
