'use client'
import '../app/admin.css'
import {useState} from 'react'
import {Card,CardContent} from './ui/card'
import {Input} from './ui/input'
import {Button} from './ui/button'
export default function Auth({register=false}){
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 async function submit(event){
 event.preventDefault()
 setBusy(true)
 try{
 const r=await fetch(register?'/api/register':'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)))})
 if(r.ok)location.replace('/dashboard')
 else setMessage((await r.json()).error)
 }catch{setMessage('Periksa koneksi internet.')}
 finally{setBusy(false)}
 }
 return <main className="min-h-dvh grid place-items-center p-5 bg-linear-to-br from-teal-50 to-sky-100">
 <Card className="w-full max-w-md py-9 rounded-3xl shadow-xl shadow-cyan-900/5"><CardContent className="space-y-6 px-8">
 <a href="/"><img src="/logo_IHC/ihc_prime_logo.png" className="w-24 mb-7" alt="IHC Photobooth"/></a>
 <h1>{register?'Daftar admin':'Masuk sebagai admin'}</h1>
 <form className="grid gap-5" onSubmit={submit}>
 <label>Email<Input name="email" type="email" required autoComplete="email"/></label>
 <label>Kata sandi<Input name="password" type="password" required minLength={10} maxLength={128} placeholder="Minimal 10 karakter" autoComplete={register?'new-password':'current-password'}/></label>
 {register&&<label>Kode undangan admin<Input name="invite" type="password" required autoComplete="off"/></label>}
 {message&&<p role="alert" className="text-sm text-destructive">{message}</p>}
 <Button size="lg" disabled={busy}>{register?'Buat akun':'Masuk'}</Button>
 </form>
 <a className="text-sm text-primary hover:underline" href={register?'/login':'/register'}>{register?'Sudah punya akun? Masuk':'Daftar dengan undangan'}</a>
 </CardContent></Card></main>
}
