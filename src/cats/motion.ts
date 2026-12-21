/** 猫の動き。どれもコマ送りで、動きを減らす設定のときは止める。SVG の中の <style> に入れる */
export const MOTION = `
.blink{opacity:0;animation:blink 5s steps(1) infinite}
.first{animation:first 1.6s steps(1) infinite}
.second{opacity:0;animation:second 1.6s steps(1) infinite}
.float{animation:float 3s steps(3) infinite}
.twinkle{animation:twinkle 4s steps(1) infinite}
.peek{animation:peek 6s steps(1) infinite}
@keyframes blink{0%,93%{opacity:0}94%,100%{opacity:1}}
@keyframes first{0%{opacity:1}50%,100%{opacity:0}}
@keyframes second{0%{opacity:0}50%,100%{opacity:1}}
@keyframes float{to{transform:translate(2px,-3px)}}
@keyframes twinkle{0%,70%{opacity:1}71%,100%{opacity:.2}}
@keyframes peek{0%,60%{opacity:1}61%,66%{opacity:0}67%,90%{opacity:1}91%,95%{opacity:0}}
@media (prefers-reduced-motion:reduce){.blink,.first,.second,.float,.twinkle,.peek{animation:none}}
`
