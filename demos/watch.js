// Hosted replays use the same player and hash links as the local archive.
'use strict'
;(()=>{
  const $=id=>document.getElementById(id)
  const menu=$('versions'),version=$('number')
  document.querySelector('.controls').prepend(menu)
  menu.addEventListener('keydown',e=>{
    const step={ArrowRight:1,ArrowLeft:-1}[e.key]
    if(!step||e.altKey||e.metaKey||e.ctrlKey)return
    const buttons=[...menu.children]
    const index=buttons.indexOf(e.target)
    if(index<0)return
    e.preventDefault()
    const next=buttons[(index+step+buttons.length)%buttons.length]
    next.focus()
    next.click()
  })
  function selected(){
    const title=$('name').textContent
    document.title='Rift Riot • '+title
    if(menu.contains(document.activeElement))menu.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
    if(version.textContent==='v20'||version.textContent==='v21'){
      $('arenaTitle').textContent='Chapters'
      $('chapters').setAttribute('aria-label','Jump to a fighter comparison or a live bout')
    }else if(version.textContent==='v19'){
      $('arenaTitle').textContent='Chapters'
      $('chapters').setAttribute('aria-label','Jump to a room setting, the pause guide or a fight')
    }else if(version.textContent==='v18'){
      $('arenaTitle').textContent='Warm-ups'
      $('chapters').setAttribute('aria-label','Compare the two versions of a warm-up')
    }else if(version.textContent==='v17'){
      $('arenaTitle').textContent='Chapters'
      $('chapters').setAttribute('aria-label','Jump to a warm-up, team select or Neon Ward')
    }else if(version.textContent==='v16'){
      $('arenaTitle').textContent='Hypers'
      $('chapters').setAttribute('aria-label','Jump to a fighter’s hyper moves')
    }
  }
  new MutationObserver(selected).observe(version,{childList:true})
  selected()
})()
