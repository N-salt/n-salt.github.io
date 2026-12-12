(() => {
  "use strict"
  const theme = matchMedia("(prefers-color-scheme: dark)")
  const bar = document.querySelector('meta[name="theme-color"]')
  const setBar = () => { if (bar) bar.content = theme.matches ? "#0d0f0e" : "#f8f8f5" }
  setBar()
  if (theme.addEventListener) theme.addEventListener("change", setBar)

  const toc = [...document.querySelectorAll(".toc a")]
  if (toc.length) {
    const sections = toc.map(a => document.querySelector(a.hash))
    const mark = () => {
      let current = sections[0]
      for (const s of sections) if (s && s.getBoundingClientRect().top <= 155) current = s
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight-4) current = sections[sections.length-1]
      for (const a of toc) {
        if (current && a.hash === "#" + current.id) a.setAttribute("aria-current","location")
        else a.removeAttribute("aria-current")
      }
    }
    mark()
    window.addEventListener("scroll", mark, {passive:true})
    window.addEventListener("resize", mark)
  }

  const paper = document.getElementById("paper")
  if (!paper) return
  const behind = document.querySelector(".behind")
  const button = document.getElementById("peel")
  const again = document.getElementById("again")
  const live = document.getElementById("demo-live")
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  let start = null, flight = false, progress = 0, suppress = false
  button.hidden = false
  function fold(p,x) {
    progress = Math.min(1, Math.max(0,p))
    paper.classList.toggle("moving", progress>0.01)
    paper.style.setProperty("--curl", (paper.offsetHeight * progress * 0.44) + "px")
    paper.style.transform = "translate("+(x*0.18)+"px,"+(-progress*10)+"px) rotate("+(-5+x*0.025)+"deg)"
  }
  function reset() {
    start = null
    if (flight) return
    paper.style.transition = reduced.matches ? "" : "transform 160ms ease"
    fold(0,0)
  }
  function release(x,viaButton) {
    if (flight) return
    flight = true
    start = null
    behind.hidden = false
    button.style.visibility = "hidden"
    button.disabled = true
    const finish = () => {
      paper.hidden = true
      live.textContent = "노티를 뗐어요. 보관함의 원본은 유지돼요."
      if (viaButton) again.focus({preventScroll:true})
    }
    if (reduced.matches || !paper.animate) { finish(); return }
    if (progress<.1) fold(.18,0)
    const tilt = Math.max(-22,Math.min(22,x/7))
    const slide = Math.max(-245,Math.min(245,x*2))
    const frame = paper.animate([
      {transform:paper.style.transform,opacity:1},
      {transform:"translate("+x*.28+"px,-42px) rotate("+(-7+tilt*.6)+"deg) scale(.985,.84)", opacity:1,offset:.29},
      {transform:"translate("+slide+"px,-460px) rotate("+(-12+tilt)+"deg) scale(.88,.75)",opacity:0}
    ],{duration:420,easing:"cubic-bezier(.28,.58,.54,1)",fill:"forwards"})
    frame.onfinish = () => { finish(); frame.cancel() }
  }
  function suppressTap() {
    suppress = true
    setTimeout(() => {suppress=false},260)
  }
  paper.addEventListener("click",e => {
    if (suppress || flight) { e.preventDefault(); e.stopPropagation() }
  },true)
  paper.addEventListener("pointerdown", e => {
    if (flight || !e.isPrimary || e.button!==0) return
    start = {x:e.clientX,y:e.clientY,id:e.pointerId}
    paper.style.transition = ""
    suppress=false
  })
  paper.addEventListener("pointermove", e => {
    if (!start || e.pointerId!==start.id) return
    const x=e.clientX-start.x, y=start.y-e.clientY
    if (Math.hypot(x,y)<7) return
    if (!paper.hasPointerCapture(e.pointerId)) paper.setPointerCapture(e.pointerId)
    suppress=true
    if (y<=0 || y<Math.abs(x)*.82) { fold(0,0); return }
    fold(y/Math.min(134,paper.offsetHeight*.45),x)
    if (progress>=1) release(x,false)
  })
  window.addEventListener("pointerup", e => {
    if (!start || e.pointerId!==start.id) return
    if (suppress) suppressTap()
    if (progress>=.74) release(e.clientX-start.x,false)
    else reset()
  })
  window.addEventListener("pointercancel",reset)
  window.addEventListener("blur",reset)
  button.addEventListener("click",() => release(-32,true))
  again.addEventListener("click",() => {
    flight = false
    suppress = false
    paper.hidden = false
    behind.hidden = true
    button.style.visibility = ""
    button.disabled = false
    reset()
    if (!reduced.matches && paper.animate) paper.animate([
      {opacity:.2,transform:"translateY(-23px) rotate(-9deg) scale(1.04)"},
      {opacity:1,transform:"rotate(-5deg)"}
    ],{duration:260,easing:"ease-out"})
    live.textContent="노티를 다시 붙였어요."
    button.focus({preventScroll:true})
  })
})()
