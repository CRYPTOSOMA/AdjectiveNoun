import{imfeelinglucky}from'adjectivenoun'

const name=document.querySelector('output'),next=()=>name.textContent=imfeelinglucky()
document.querySelector('#lucky').onclick=next
next()
