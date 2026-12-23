import {fileURLToPath} from 'node:url'

const handwriting = fileURLToPath(new URL('../fonts/MaShanZheng-Regular.ttf',import.meta.url))
const presets = {
  minimal: {color:'#075b50',background:'#dcf5ed',mark:'none',line:'#278377'},
  handwritten: {color:'#204ca5',background:'transparent',mark:'underline'},
  highlighter: {color:'#604408',background:'#fff5c2',mark:'highlight'}
}

export function appearance(note,defaultStyle='minimal') {
  const style=note.style??defaultStyle
  const hand=style==='handwritten'
  const base=presets[style]
  const {color,background,mark,fontFamily=hand?'Ma Shan Zheng':'Microsoft YaHei'}={...base,...note}
  const line=note.color??base.line??color
  const ink=note.markColor??(mark==='highlight'?'#ffda32':line)
  return {hand,color,background,mark,line,ink,fontFamily,
    fontfile:fontFamily==='Ma Shan Zheng'?handwriting:undefined}
}

// Fixed Bézier control points keep pen strokes reproducible across renders.
export function drawMark({width:w,height:h},style,stroke) {
  const {mark,ink,hand}=style
  const g=stroke*1.5
  if (mark==='none') return ''
  if (mark==='highlight') return `<path fill="${ink}" opacity=".39" d="M0 ${h*.23} Q${w*.45} ${h*.12} ${w} ${h*.19} l${-g} ${h*.78} Q${w*.55} ${h*.91} 0 ${h}Z"/>`
  let d
  if (mark==='box') d=hand
    ? `M${-g} 0 Q${w*.6} ${-2*g} ${w+g} ${-g} L${w+g} ${h+g} Q${w*.6} ${h+2*g} ${-g} ${h+g} L${-g} ${-g}`
    : `M${-g} ${-g} H${w+g} V${h+g} H${-g} Z`
  if (mark==='circle') {
    const rx=w*.58+g,ry=h*.64+g
    d=`M${w/2-rx} ${h/2} a${rx} ${ry} 0 1 1 ${2*rx} 0 a${rx} ${ry} 0 1 1 ${-2*rx} 0`
    if (hand) d=`M${w*.72} ${h/2-ry}
      C${-w*.35} ${-h*.4} ${-w*.38} ${h*1.34} ${w*.53} ${h/2+ry}
      C${w*1.33} ${h*1.12} ${w*1.31} ${-h*.4} ${w*.48} ${h/2-ry+2}`
  }
  if (mark==='underline') d=hand
    ? `M0 ${h+g} Q${w*.42} ${h+2*g} ${w} ${h+g*.6}`
    : `M0 ${h+g} H${w}`
  if (mark==='wave') {
    const count=Math.max(1,Math.round(w/(stroke*7))), step=w/count
    d=`M0 ${h+2*g}`+` q${step/4} ${-2*g} ${step/2} 0 t${step/2} 0`.repeat(count)
  }
  return `<path d="${d}" stroke="${ink}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
}
