export default function Loading(){
  return <div className="wrap page" role="status">
    <span className="sr-only">Loading page</span>
    {[40,85,70,60].map(n=><div key={n} style={{width:n+'%'}} className="mb-6 h-5 animate-pulse rounded bg-default first:h-10"/>)}
  </div>
}
