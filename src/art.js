// Small line icons are drawn for this interface on a 24-unit grid.
const glyphs = {
  pencil:'<path d="M4 20l4.6-1 11-11a2.8 2.8 0 00-4-4l-11 11L4 20zM13.8 6l4 4M4.8 15l4 4"/>',
  question:'<circle cx="12" cy="12" r="9.2"/><path d="M8.8 9a3.2 3.2 0 016.4 0c0 2.6-3.2 2.5-3.2 5M12 17h.01" stroke-width="2"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM15.5 8a6 6 0 010 8M18.5 5a10 10 0 010 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 10l5 5M16 15l5-5"/>',
  gear:'<path d="M10 3l.7-1h2.6l.7 1 .6 1.6 1.9.8 1.8-.7 1.1.2 1.8 2.2-.2 1.1-1.1 1.5.2 2 1.5 1.1.4 1.2-1 2.5-1 .6-2-.1-1.4 1.4v1.9l-.8 1-2.6.6-1-.6-1-1.6-1.9-.4-1.6 1-1.2-.1-2-1.9-.2-1.2.8-1.7-.7-1.9-1.7-.7-.7-1L2.4 9l.8-.9 1.8-.4L6 6l-.4-1.7 2.3-1.2 1.4.9z"/><circle cx="12" cy="12" r="3.4"/>',
  book:'<path d="M12 6C9 3.5 5.5 3.8 2 4v15c3.7-.4 7.2-.3 10 1.4 2.8-1.7 6.3-1.8 10-1.4V4c-3.5-.2-7-.5-10 2zm0 0v14M5 8l4 .6M5 12l4 .6M15 8.6l4-.6M15 12.6l4-.6"/>',
  scroll:'<path d="M5 3h13a3 3 0 013 3v2h-4M7 17V5a2 2 0 00-4 0v3h4m10 9V6a3 3 0 013-3M14 21H4a2 2 0 01-2-2v-2h12v2a2 2 0 004 0v-2h-4M10 9h4m-4 4h4"/>',
  history:'<path d="M3 10a9 9 0 119 11 9 9 0 01-8.1-5.1M3 4v6h6M12 7v5l3.3 2.4"/>',
  star:'<path d="M10 3c0 6-2.2 8.5-8 9.3 5.8.6 8 3 8 8.7 0-5.7 2.7-8 8-8.7-5.3-.8-8-3.3-8-9.3zM18.5 2v6M15.5 5h6M19 16v4m-2-2h4"/>',
  oracle:'<path d="M2 12s4.5-7 10-7 10 7 10 7-4.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.6"/><path d="M12 2v3m0 14v3"/>',
  coin:'<path d="M3.5 6.5L12 2l8.5 4.5v10.9L12 22l-8.5-4.6zM3.5 6.5L12 11l8.5-4.5M12 11v11M8 4.1l8.4 4.5"/>',
  crystal:'<path d="M3 9l3.5-5h11L21 9l-9 12zM3 9h18M12 21L8.2 9 12 4l3.8 5L12 21"/>',
  time:'<path d="M5 2h14M5 22h14M7 2v4a6 6 0 003 5l2 1 2-1a6 6 0 003-5V2M7 22v-4a6 6 0 013-5l2-1 2 1a6 6 0 013 5v4M8 7h8m-7 12h6"/>',
  leaf:'<path d="M5 19C0 9 11 4 21 3c0 10-4.5 19-16 16zm-2 3L16 9M9 16l5-.2"/>',
  lotus:'<path d="M12 19C4 14 11 4 12 3c1 1 8 11 0 16zM8 10L3 7c0 5 .8 11 9 12 8.2-1 9-7 9-12l-5 3M2 14c1 7 7 7 10 5 3 2 9 2 10-5"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  right:'<path d="M9 5l7 7-7 7"/>',
  left:'<path d="M15 5l-7 7 7 7"/>',
  down:'<path d="M5 9l7 7 7-7"/>',
  next:'<path d="M3 12h17M14 6l6 6-6 6"/>',
  skip:'<path d="M3 5l9 7-9 7zm10 0l9 7-9 7z"/>',
  fast:'<path d="M5 6l6 6-6 6m8-12l6 6-6 6"/>',
  close:'<path d="M5 5l14 14M5 19L19 5"/>',
  check:'<path d="M4 12l5 5L20 6" stroke-width="2.5"/>',
  save:'<path d="M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-7h8v7"/>',
  download:'<path d="M12 3v12m-5-5l5 5 5-5M4 16v5h16v-5"/>',
  upload:'<path d="M12 16V3m-5 5l5-5 5 5M4 16v5h16v-5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="1.4"/><path d="M8 10V7a4 4 0 118 0v3M12 14v3"/>',
  bag:'<path d="M8 8L6 3q3-1 6 1 3-2 6-1l-2 5q5 5 5 9c0 6-18 6-18 0q0-4 5-9zM7 8h10M12 12l3 3-3 3-3-3z"/>',
  sword:'<path d="M8 14L18 3l3-1-1 5L10 17zM5 12l7 7M3 20l5-5M2 18l4 4"/>',
  stall:'<path d="M5 4h14l3 6H2l3-6zM4 13v8h16v-8M2 10a2.5 2.5 0 005 0 2.5 2.5 0 005 0 2.5 2.5 0 005 0 2.5 2.5 0 005 0M9 21v-5h6v5"/>',
  shield:'<path d="M12 2L4 5v7c0 4 4 8 8 10 4-2 8-6 8-10V5zM8 12l3 3 5-6"/>',
  circle:'<circle cx="12" cy="12" r="9"/><path d="M12 4v4m0 8v4M4 12h4m8 0h4M12 8l4 4-4 4-4-4z"/>',
  replay:'<path d="M4 8a9 9 0 111 10M4 3v6h6"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="M17 7l-3 7-7 3 3-7zM12 1v3m0 16v3M1 12h3m16 0h3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1" stroke-width="2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4m8-4v4M8 15h3"/>',
  chart:'<path d="M2 19l6-11 5 11M10 12l5-9 7 16H2M5 3v4M3 5h4"/>'
}
export function icon(name,size=20,extra='') {
  return '<svg aria-hidden="true" class="icon '+extra+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none">'+(glyphs[name]||'')+'</svg>'
}
export function pic(index,more='') {
  return '<span aria-hidden="true" class="pic pic-'+index+' '+more+'" style="--x:'+(index%3*50)+'%;--y:'+(Math.floor(index/3)*50)+'%"></span>'
}
export function taiji() {
  const lines=[7,3,5,1,0,4,2,6].map((n,i)=>'<g transform="rotate('+45*i+' 24 24)">'+[0,1,2].map(j=>{
    const y=3+j*3
    return '<path d="M17 '+y+((n>>j)&1?'h14':'h6m2 0h6')+'"/>'
  }).join('')+'</g>').join('')
  return '<svg class="taiji icon" aria-hidden="true" width="36" height="36" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7"><g>'+lines+'</g><circle cx="24" cy="24" r="11" stroke-width="1.2"/><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M24 13a11 11 0 010 22 5.5 5.5 0 010-11 5.5 5.5 0 000-11M24 28a1.6 1.6 0 100 3.2 1.6 1.6 0 000-3.2"/><circle cx="24" cy="18.5" r="1.6" stroke="none" fill="currentColor"/></svg>'
}
export function corners() {
  return [0,1,2,3].map(n=>'<svg viewBox="0 0 52 52" aria-hidden="true" class="corner c'+n+'" fill="none" stroke="currentColor" stroke-width="1.1"><path d="M1 50V12H12V1H50M6 40V6H40M1 21h9V10h11V1M15 20l5-5 5 5-5 5zM20 15V6M15 20H6"/><path d="M1 39L4 35 1 31M39 1L35 4 31 1" fill="currentColor"/></svg>').join('')
}
export function decoration(label) {
  return '<div class="rule-title"><i></i><span>'+label+'</span><i></i></div>'
}
export function birdArt(){
  return '<svg class="birds" viewBox="0 0 150 62" aria-hidden="true"><g fill="currentColor"><path d="M4 24q13-4 22 5 1-9 18-17-12 8-17 22-8-9-23-10zM54 16q11-1 16 4 4-11 18-15-11 5-17 19-5-6-17-8zM74 45q8-3 15 1 1-7 10-9-8 4-10 12-5-5-15-4zM110 21q8-1 13 4 2-6 13-10-10 6-13 13-5-5-13-7zM41 47q6-2 10 1 1-4 8-6-6 4-8 9-4-4-10-4z"/></g></svg>'
}
