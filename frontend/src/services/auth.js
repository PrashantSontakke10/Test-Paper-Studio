export async function auth(action, fields){
  const response = await fetch('/api/auth/'+action, fields ? {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)
  } : {})
  if(action==='me' && response.status===401){
    location.replace('/login')
    return
  }
  if(response.status===429) throw Error('Too many attempts. Try again in 15 minutes.')
  if(!response.headers.get('content-type')?.includes('application/json')) throw Error('Request failed. Please try again.')
  const data = await response.json()
  if(!response.ok) throw Error(data.error || 'Request failed.')
  return data
}