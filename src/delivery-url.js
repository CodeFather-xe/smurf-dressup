// Prefer the address that actually served the app (LAN or hosted), unless the
// operator explicitly supplied a phone-facing origin. localhost is laptop-only.
const loopback=host=>host==='localhost'||host.endsWith('.localhost')||host==='0.0.0.0'||host==='[::]'||host==='[::1]'||/^127\./.test(host);
const localNetwork=host=>loopback(host)||host.endsWith('.local')||host==='local'||!host.includes('.')||/^10\./.test(host)||/^192\.168\./.test(host)||/^172\.(1[6-9]|2\d|3[01])\./.test(host)||/^169\.254\./.test(host)||/^\[(fc|fd|fe80)/i.test(host);
function httpOrigin(value) {
  let url;
  try {url=new URL(value);}catch {throw new Error('عنوان رابط الهاتف غير صالح. راجع إعداد localBaseUrl أو --base-url.');}
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash||!['','/'].includes(url.pathname))throw new Error('استخدم عنوان الموقع فقط مع المنفذ، دون مسار إضافي.');
  return url;
}
export function resolveLocalDelivery(data,{origin,override=''}={}) {
  if(!/^[0-9a-f]{32}\.(jpg|webp)$/.test(data.id))throw new Error('لم يصل رابط الصورة من السيرفر.');
  const app=httpOrigin(origin);
  let base;
  if(override.trim())base=httpOrigin(override.trim());
  else if(data.baseUrlExplicit)base=httpOrigin(new URL(data.url).origin);
  else if(!loopback(app.hostname))base=app;
  else base=httpOrigin(new URL(data.url).origin);
  if(loopback(base.hostname))throw new Error('لم يُكتشف عنوان شبكة يصل إليه الهاتف. صِل اللابتوب بشبكة Wi-Fi وأعد تشغيل السيرفر، أو حدّد عنوانه باستخدام --base-url.');
  return {url:new URL(`/photo/${data.id}`,base).href,downloadUrl:new URL(`/download/${data.id}`,base).href,cloud:false,local:localNetwork(base.hostname)};
}
