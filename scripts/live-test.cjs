require('dotenv/config');
const { Client } = require('pg');
const base = 'https://pawpantry-phi.vercel.app';
const results = [];
const chk = (n, ok, m, x='') => { results.push([n, ok]); console.log(`${ok?'PASS':'FAIL'} #${n} ${m} ${x}`); };
async function page(path, cookie='') { const r = await fetch(base+path,{headers:{cookie},redirect:'manual'}); return {status:r.status, loc:r.headers.get('location'), text:await r.text()}; }
function hidden(html, marker){ const forms=html.split('<form').slice(1); const h=marker?forms.find(f=>f.includes(marker)):forms[0]; if(!h) throw new Error('form not found '+marker); const f=new FormData(); for (const m of h.matchAll(/<input type="hidden" name="(\$ACTION[^"]*)"(?: value="([^"]*)")?\/>/g)) f.append(m[1],(m[2]??'').replace(/&quot;/g,'"').replace(/&amp;/g,'&')); return f; }
async function post(path, fields, cookie, html, marker){ const form=hidden(html,marker); for(const[k,v]of fields) form.append(k,v); const r=await fetch(base+path,{method:'POST',body:form,redirect:'manual',headers:{cookie}}); return {status:r.status, loc:r.headers.get('location'), sc:r.headers.get('set-cookie'), text:await r.text()}; }
const login = async (e,p) => { const h=(await page('/login')).text; const r=await post('/login',[['email',e],['password',p]],'',h,'name="email"'); return r.sc.split(';')[0]; };
async function action(id, args, cookie){ const r=await fetch(base+'/',{method:'POST',headers:{cookie,'Next-Action':id,'Content-Type':'text/plain;charset=UTF-8',Accept:'text/x-component'},body:JSON.stringify(args)}); return r.text(); }
async function actionId(path, name, cookie){ const html=(await page(path,cookie)).text; for(const s of [...html.matchAll(/src="(\/_next\/static\/[^"]+\.js)"/g)].map(m=>m[1])){ const js=await (await fetch(base+s)).text(); for(const m of js.matchAll(/createServerReference\)?\(\s*"([0-9a-f]{20,})"[^)]*?"(\w+)"\)/g)) if(m[2]===name) return m[1]; } throw new Error('action id not found '+name); }
(async()=>{
  const db=new Client({connectionString:process.env.DIRECT_URL}); await db.connect(); const q=async(s,p=[])=>(await db.query(s,p)).rows;
  const asha=(await q("select id from users where email='asha@pawpantry.test'"))[0].id;
  const variant=(await q("select v.id,v.stock,v.price_paise,p.id pid from product_variants v join products p on p.id=v.product_id where p.name='Adult Dog Chicken & Rice' and v.label='3 kg'"))[0];
  const ashaC=await login('asha@pawpantry.test','Shopper@12345'), adminC=await login('admin@pawpantry.test','Admin@12345'), raviC=await login('ravi@pawpantry.test','Review@12345');
  await q('delete from cart_items where user_id=$1',[asha]);
  // 1 good-for
  let r=await page('/products?pet=dog&category=food',ashaC); chk(1,/Good for Bruno/.test(r.text.replace(/<!-- -->/g,'')),'Good-for tag shows Bruno on dog food');
  r=await page('/products?pet=cat&category=food',ashaC); const t1=r.text.replace(/<!-- -->/g,''); chk(1,/Good for Milo/.test(t1),'Good-for tag shows Milo on senior cat food (Milo is 11)');
  // 2 pack prices
  r=await page('/products/'+variant.pid); const packs=[...r.text.replace(/<!-- -->/g,'').matchAll(/(\d+ kg) · (₹[\d,]+)/g)].map(m=>m[1]+' '+m[2]); chk(2,new Set(packs.map(p=>p.split(' ').slice(2).join())).size===3&&packs.length>=3,'three pack sizes with different prices',packs.join(', '));
  // 11 tamper + 3 real add to cart + order
  const addId=await actionId('/products/'+variant.pid,'addToCart',ashaC);
  let out=await action(addId,[{variantId:variant.id,quantity:variant.stock+1,isSubscription:false}],ashaC); chk(6,/Only \d+ in stock/.test(out),'adding more than stock is rejected',(out.match(/Only[^"]*/)||[''])[0]);
  out=await action(addId,[{variantId:variant.id,quantity:1,isSubscription:false}],ashaC); chk(3,/"ok":true/.test(out),'add 1 x 3 kg pack to cart (real add-to-cart action)');
  r=await page('/cart',ashaC); chk(3,r.status===200&&/10<!-- -->% off|Birthday month/.test(r.text),'cart shows birthday 10% off automatically');
  const stockBefore=(await q('select stock from product_variants where id=$1',[variant.id]))[0].stock;
  const co=(await page('/checkout',ashaC)).text;
  r=await post('/checkout',[['shipName','Asha'],['phone','9876543210'],['addressLine','12 MG Road'],['city','Pune'],['pincode','411001'],['paymentMethod','upi'],['price','1'],['totalPaise','1'],['unitPricePaise','1']],ashaC,co,'name="shipName"');
  chk(11,r.status===303&&/success/.test(r.loc||''),'changed price sent from the browser: order placed at DB price', r.loc);
  const oid=new URL(r.loc,base).searchParams.get('order'); const o=(await q('select * from orders where id=$1',[oid]))[0]; const it=(await q('select * from order_items where order_id=$1',[oid]))[0];
  chk(11,it.unit_price_paise===variant.price_paise&&o.total_paise<variant.price_paise&&o.total_paise>1,'order used the database price',`unit ${it.unit_price_paise} total ${o.total_paise}`);
  chk(13,it.discount_pct===10&&o.discount_paise===Math.round(variant.price_paise*0.1),'birthday month: 10% discount recorded on the order item',`pct ${it.discount_pct}`);
  const stockAfter=(await q('select stock from product_variants where id=$1',[variant.id]))[0].stock; chk(3,stockAfter===stockBefore-1,'stock of that pack dropped by 1',`${stockBefore} -> ${stockAfter}`);
  r=await page('/orders',ashaC); chk(3,r.text.replace(/<!-- -->/g,'').includes('PP-'+o.order_no),'order appears in history');
  // 5 empty cart
  r=await page('/checkout',ashaC); chk(5,r.loc==='/cart','checkout with an empty cart is blocked (sent to /cart)');
  // 8 other user's order
  r=await page('/orders/'+oid,raviC); chk(8,r.status===404,'another user opening this order id gets not found');
  // 9 logged out
  r=await page('/cart'); chk(9,/^\/login/.test(r.loc||''),'logged-out /cart redirects to login',r.loc);
  // 7 admin blocked
  r=await page('/admin',ashaC); chk(7,r.status===404,'normal user opening /admin is blocked'); 
  const adminHtml=(await page('/admin/products/new',adminC)).text;
  const f=[['name','Live Test Toy '+Date.now()],['description','Created by the live test'],['petType','cat'],['lifeStage','all'],['category','toys'],['imageUrl','https://picsum.photos/seed/livetest/600/450'],['isActive','on'],['vId',''],['vLabel','Default'],['vPrice','99'],['vStock','3']];
  r=await post('/admin/products/new',f.map(x=>x[0]==='name'?['name','Blocked Toy']:x),ashaC,adminHtml,'name="vLabel"'); chk(7,/Not allowed/.test(r.text)&&(await q("select 1 from products where name='Blocked Toy'")).length===0,'normal user calling the admin save action is blocked');
  // 4 admin adds
  r=await post('/admin/products/new',f,adminC,adminHtml,'name="vLabel"'); const lp=await page('/products?pet=cat&category=toys'); chk(4,r.status===303&&lp.text.includes(f[0][1]),'admin adds a product and it appears in the store');
  await q('delete from products where name=$1',[f[0][1]]);
  // 10 duplicate email
  const sh=(await page('/signup')).text; r=await post('/signup',[['name','Dup'],['email','asha@pawpantry.test'],['password','longenough1']],'',sh,'name="email"'); chk(10,/already exists/.test(r.text),'sign up with an existing email is rejected');
  // 12 reviews: asha bought -> 3rd review, then a 4th from a new buyer
  const revId=await actionId('/products/'+variant.pid,'saveReview',ashaC);
  await q('delete from review_summaries where product_id=$1',[variant.pid]);
  out=await action(revId,[{productId:variant.pid,rating:5,body:'Bruno gobbles it up every day.'}],ashaC); chk(12,/"ok":true/.test(out),'third review saved');
  let s1=(await q('select summary,review_count,generated_at from review_summaries where product_id=$1',[variant.pid]))[0]; r=await page('/products/'+variant.pid);
  chk(12,!!s1&&s1.review_count===3&&/Customers say/.test(r.text)&&/AI-generated from customer reviews/.test(r.text),'"Customers say" box appears with the AI label', s1?'':'(no summary)');
  const nu='live'+Date.now()+'@example.com'; const sh2=(await page('/signup')).text; const su=await post('/signup',[['name','Live Tester'],['email',nu],['password','longenough1']],'',sh2,'name="email"'); const nuC=su.sc.split(';')[0];
  const nuid=(await q('select id from users where email=$1',[nu]))[0].id;
  out=await action(revId,[{productId:variant.pid,rating:4,body:'I tried to review without buying.'}],nuC); chk(12,/Only customers who bought/.test(out),'review without buying is rejected');
  const no=(await q("insert into orders(id,user_id,status,subtotal_paise,discount_paise,total_paise,ship_name,phone,address_line,city,pincode,payment_method) values (gen_random_uuid(),$1,'placed',1,0,1,'T','9876543210','addr line','Pune','411001','cod') returning id",[nuid]))[0].id;
  await q("insert into order_items(id,order_id,variant_id,product_name,variant_label,unit_price_paise,quantity,discount_pct) values (gen_random_uuid(),$1,$2,'x','3 kg',1,1,0)",[no,variant.id]);
  out=await action(revId,[{productId:variant.pid,rating:4,body:'Good value for the 3 kg pack, a bit pricey.'}],nuC);
  const s2=(await q('select summary,review_count,generated_at from review_summaries where product_id=$1',[variant.pid]))[0]; chk(12,/"ok":true/.test(out)&&s2.review_count===4&&s2.generated_at>s1.generated_at,'fourth review updates the summary',`count ${s2.review_count}`);
  // 14 diet
  const petId=(await q("select id from pets where user_id=$1 and name='Bruno'",[asha]))[0].id; const dietId=await actionId('/pets/'+petId+'/diet','generateDietPlan',ashaC);
  out=await action(dietId,[{petId}],ashaC); const rows=[...out.matchAll(/"gramsPerDay":(\d+)/g)]; chk(14,/"ok":true/.test(out)&&rows.length>0,'diet plan returns real products with grams per day',`${rows.length} item(s)`);
  r=await page('/pets/'+petId+'/diet',ashaC); chk(14,/Diet plan for/.test(r.text),'diet page loads for the pet owner');
  r=await page('/pets/'+petId+'/diet',raviC); chk(14,r.status===404,'another user cannot open this pet diet page');
  // cleanup
  await q('delete from reviews where user_id in ($1,$2) and product_id=$3',[asha,nuid,variant.pid]); await q('delete from review_summaries where product_id=$1',[variant.pid]);
  await q('delete from order_items where order_id=$1',[no]); await q('delete from orders where id in ($1,$2)',[no,oid]); await q('delete from users where id=$1',[nuid]); await q('delete from cart_items where user_id=$1',[asha]);
  await q('update product_variants set stock=$2 where id=$1',[variant.id,stockBefore]);
  await db.end();
  console.log('\nTOTAL', results.filter(x=>x[1]).length+'/'+results.length,'passed');
})().catch(e=>{console.error('ERR',e);process.exit(1)});
