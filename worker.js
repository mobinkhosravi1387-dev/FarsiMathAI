const SITE_ORIGIN="https://mobinkhosravi1387-dev.github.io";
const MAX_IMAGE_BYTES=5*1024*1024;
const DEFAULT_MODEL="gemini-3.8-flash";
function cors(origin){return {"Access-Control-Allow-Origin":origin===SITE_ORIGIN?SITE_ORIGIN:"null","Access-Control-Allow-Methods":"POST, GET, OPTIONS","Access-Control-Allow-Headers":"Content-Type, Authorization","Access-Control-Max-Age":"86400","Vary":"Origin"};}
function json(data,status,origin){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...cors(origin)}});}
function toBase64(bytes){let binary="";for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary);}
export default {async fetch(request,env){
 const origin=request.headers.get("Origin")||"";
 if(origin!==SITE_ORIGIN)return new Response("Forbidden origin",{status:403});
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors(origin)});
 if(request.method==="GET")return json({ok:true,service:"RiaziYar API"},200,origin);
 if(request.method!=="POST")return json({error:"Method not allowed"},405,origin);
 if(!env.GEMINI_API_KEY)return json({error:"کلید هوش مصنوعی روی سرور تنظیم نشده است."},503,origin);
 try{
  const form=await request.formData();
  const question=String(form.get("question")||"").trim().slice(0,12000);
  const topic=String(form.get("topic")||"عمومی").slice(0,80);
  const image=form.get("image");
  if(!question&&!(image instanceof File))return json({error:"متن سؤال یا تصویر آن را ارسال کن."},400,origin);
  const input=[{type:"text",text:[
   "تو دستیار آموزشی ریاضی‌یار هستی. به فارسی روان پاسخ بده.",
   "موضوع: "+topic,
   "مسئله را دقیق بخوان، داده‌ها و خواسته را مشخص کن، راه‌حل درست را مرحله‌به‌مرحله توضیح بده و پاسخ نهایی را واضح بنویس.",
   "اگر صورت سؤال ناقص، ناخوانا یا مبهم است حدس نزن و ابهام را بگو.",
   "در محاسبات علامت‌ها و واحدها را کنترل کن و روش ساده‌تر و آموزشی‌تر را انتخاب کن.",
   "اگر تصویر چند سؤال دارد، شماره سؤال موردنظر را بپرس؛ مگر اینکه فقط یک سؤال واضح باشد.",
   "متن سؤال: "+(question||"سؤال ریاضی داخل تصویر را بخوان و حل کن.")
  ].join("\n")}];
  if(image instanceof File&&image.size>0){
   if(image.size>MAX_IMAGE_BYTES)return json({error:"حجم تصویر باید کمتر از ۵ مگابایت باشد."},413,origin);
   if(!image.type.startsWith("image/"))return json({error:"فایل ارسالی باید تصویر باشد."},415,origin);
   input.push({type:"image",data:toBase64(new Uint8Array(await image.arrayBuffer())),mime_type:image.type});
  }
  const response=await fetch("https://generativelanguage.googleapis.com/v1beta/interactions",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY,"Api-Revision":"2026-05-20"},body:JSON.stringify({model:env.GEMINI_MODEL||DEFAULT_MODEL,input})});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok)return json({error:payload.error?.message||"سرویس هوش مصنوعی پاسخ مناسبی نداد."},response.status,origin);
  let answer=payload.output_text||"";
  if(!answer&&Array.isArray(payload.steps))answer=payload.steps.filter(s=>s.type==="model_output").flatMap(s=>s.content||[]).filter(p=>p.type==="text").map(p=>p.text).join("\n");
  if(!answer)return json({error:"پاسخ متنی از مدل دریافت نشد."},502,origin);
  return json({answer,model:payload.model||env.GEMINI_MODEL||DEFAULT_MODEL},200,origin);
 }catch(e){return json({error:"خطا در پردازش درخواست: "+(e?.message||"unknown")},500,origin);}
}};
