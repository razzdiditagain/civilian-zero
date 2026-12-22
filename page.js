const el = selector => document.querySelector(selector)
document.querySelectorAll('.studio,.name').forEach(node => node.textContent = game.studio)
try {
  const url = new URL(game.download)
  if (url.protocol === 'https:') {
    el('#download').href = url.href
    el('#download').hidden = false
  }
} catch {}
document.title = 'CIVILIAN ZERO — ' + game.studio
document.querySelector('meta[name=author]').content = game.studio
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
const clamp = x => Math.min(1,Math.max(0,x))
const sections = [...document.querySelectorAll('main section')]
let pending=false
function update(){
  pending=false
  const live=motion.matches && !!window.drawScene
  document.body.classList.toggle('live',live)
  el('.scroll').hash=live?'fall':'flight'
  const t=live?Math.min(8.4,scrollY/el('.frame').offsetHeight):0
  const alpha=[1-clamp((t-.18)*2.4),clamp((t-.72)*2.2)*clamp((2.18-t)*2.6),clamp((t-2.18)*3.1)*clamp((3.67-t)*3.4),clamp((t-3.72)*2.6)*clamp((5.6-t)*2.6),clamp((t-5.7)*3)*clamp((7-t)*3),clamp((t-7.06)*3.2)]
  sections.forEach((s,i)=>{
    s.style.opacity=live?alpha[i]:1
    s.inert=live&&i===0&&!alpha[i]
  })
  el('#object').hidden=!live
  if(!live)return
  const descent=clamp((t-1.6)/2.21)
  const bank=1-descent
  const portrait=innerWidth<innerHeight
  const approach=el('.approach')
  approach.style.opacity=clamp((t-1.62)*2.7)
  const sweep=clamp((descent-.45)/.48)
  const glide=sweep*sweep*(3-2*sweep)
  approach.style.backgroundPosition=portrait?(84-28*glide)+'% center':'61% 45%'
  const zoom=1.12+(portrait?.24:.08)*bank+.86*descent**2.5
  approach.style.transform='rotate('+(-5*bank)+'deg) scale('+zoom+')'
  el('.dock').style.opacity=clamp((t-3.38)*2.4)
  el('.hill').style.opacity=clamp((t-5.37)*2)
  el('.dock').style.transform='scale('+(1+.25*clamp((t-3.38)/2.4))+')'
  el('.hill').style.transform='scale('+(1.04+clamp((t-5.37)/3)*.22)+')'
  // Hold the objects back for the descent over the harbour.
  const sceneTime=t<2.12?t:t<5.76?2.12+clamp((t-3.52)/2.24)*1.68:3.8+clamp((t-7.55)/.85)*.9
  window.drawScene(sceneTime,t)
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
function start(){
  if(motion.matches&&!el('#models')){
    const script=document.createElement('script')
    script.id='models'
    script.src='model.js'
    document.body.append(script)
  }
  schedule()
}
addEventListener('scroll',schedule,{passive:true})
addEventListener('resize',schedule)
motion.addEventListener('change',start)
start()

const form=el('#signup'), field=form.elements.email, submit=form.querySelector('button')
const message=form.querySelector('[role=status]')
const local=false
const endpoint=game.waitlist.startsWith('https://')?game.waitlist:local?'./waitlist':''
if(!endpoint){
  el('#waitlist').hidden=true
  el('a[href="#waitlist"]').hidden=true
}
if(endpoint)submit.disabled=false
else message.textContent=location.protocol==='file:'?'Open the local preview to join the waitlist.':'Signups are not open yet.'
el('a[href="#waitlist"]').addEventListener('click',()=>field.focus({preventScroll:true}))
form.addEventListener('submit',async e=>{
  e.preventDefault()
  if(submit.disabled||!endpoint)return
  submit.disabled=true
  field.readOnly=true
  message.textContent='Saving…'
  try{
    const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email:field.value.trim()}),signal:AbortSignal.timeout(10000)})
    if(!response.ok||!(await response.json()).ok)throw new Error()
    form.reset()
    message.textContent='You’re on the waitlist.'
  }catch{
    message.textContent='Couldn’t save your email. Please try again.'
  }finally{
    field.readOnly=false
    submit.disabled=false
  }
})
