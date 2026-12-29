// Direct client uploads bypass file validation. Use the owner-only upload route.
export function GET(){return new Response(null,{status:410})}
