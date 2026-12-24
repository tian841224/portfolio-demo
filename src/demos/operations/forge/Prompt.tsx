import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function Prompt({title,close,children}:{title:string,close:()=>void,children:ReactNode}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const node=dialog.current!
    if(node.showModal)node.showModal()
    else node.open=true
    return ()=>node.close?.()
  },[])
  return <dialog className="f-dialog" ref={dialog} aria-label={title} onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div>
      <header><h2>{title}</h2><button type="button" aria-label="關閉" onClick={close}><X size={20}/></button></header>
      {children}
    </div>
  </dialog>
}
