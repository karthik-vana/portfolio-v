import {useRef,useState,lazy,Suspense} from 'react'
import Icon from './Icon'

const Conversation=lazy(()=>import('./Conversation'))
export default function Nova(){
  const dialog=useRef(null)
  const [started,start]=useState(false)
  const [open,setOpen]=useState(false)
  function show(){
    start(true)
    setOpen(true)
    dialog.current.showModal()
  }
  return <>
    <button className="nova pill" onClick={show} aria-haspopup="dialog"><span className="orb"/>Ask Nova</button>
    <dialog ref={dialog} aria-label="Nova · Portfolio assistant" onClose={()=>setOpen(false)}
      onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <Suspense fallback={<button className="pill" onClick={()=>dialog.current.close()}>Close <Icon name="close"/></button>}>
        {started && <Conversation open={open} close={()=>dialog.current.close()}/>}
      </Suspense>
    </dialog>
  </>
}
