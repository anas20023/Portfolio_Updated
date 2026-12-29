export const operations = {
  json: 'Format JSON',
  minify: 'Minify JSON',
  encode: 'Encode URL component',
  decode: 'Decode URL component',
  base64: 'Encode Base64',
  text: 'Decode Base64',
  uuid: 'Generate UUID',
};
export type Mode = keyof typeof operations;
export const maxLength = 100000;
export function transform(mode:Mode, input:string) {
  if(mode==='uuid') return crypto.randomUUID();
  if(!input.length || input.length>maxLength) throw new Error('Enter 1 to 100,000 characters.');
  switch(mode){
    case 'json':
    case 'minify': {
      const data=JSON.parse(input);
      const output=JSON.stringify(data,null,mode==='json'?2:0);
      if(output.length>2000000) throw new Error('Result too large');
      return output;
    }
    case 'encode': return encodeURIComponent(input);
    case 'decode': return decodeURIComponent(input);
    case 'base64': {
      let binary='';
      for(const byte of new TextEncoder().encode(input)) binary+=String.fromCharCode(byte);
      return btoa(binary);
    }
    case 'text': return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
      .decode(Uint8Array.from(atob(input),c=>c.charCodeAt(0)));
  }
}
