const KEY_THEME='cafeRaiz_tema',KEY_FAV='cafeRaiz_favoritos',KEY_CART='cafeRaiz_carrito';
function read(key,def){try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}}
function save(key,val){localStorage.setItem(key,JSON.stringify(val))}
const btnMenu=document.getElementById('btn-menu'),nav=document.getElementById('menu-principal');
btnMenu?.addEventListener('click',()=>{const open=nav.classList.toggle('abierto');btnMenu.setAttribute('aria-expanded',open)});
const themeBtn=document.getElementById('btn-tema');
function setTheme(t){document.body.classList.toggle('oscuro',t==='oscuro');if(themeBtn)themeBtn.textContent=t==='oscuro'?'☀️':'🌙'}
setTheme(read(KEY_THEME,'claro'));themeBtn?.addEventListener('click',()=>{const t=document.body.classList.contains('oscuro')?'claro':'oscuro';setTheme(t);save(KEY_THEME,t)});
let favorites=read(KEY_FAV,[]),cart=read(KEY_CART,[]);
const cards=[...document.querySelectorAll('.tarjeta')],search=document.getElementById('buscador'),empty=document.getElementById('sin-resultados');
let category='todos';
function filter(){const q=(search?.value||'').toLowerCase().trim();let count=0;cards.forEach(c=>{const ok=c.dataset.nombre.includes(q)&&(category==='todos'||c.dataset.categoria===category);c.hidden=!ok;if(ok)count++});if(empty)empty.hidden=count>0}
search?.addEventListener('input',filter);
document.querySelectorAll('.filtro').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filtro;document.querySelectorAll('.filtro').forEach(x=>x.classList.toggle('activo',x===b));filter()}));
cards.forEach(c=>{const id=Number(c.dataset.id),name=c.querySelector('h3').textContent,price=Number(c.dataset.precio),fav=c.querySelector('.btn-fav');if(favorites.includes(id)){fav.textContent='♥';fav.setAttribute('aria-pressed','true')}
fav.addEventListener('click',()=>{favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];save(KEY_FAV,favorites);fav.textContent=favorites.includes(id)?'♥':'♡';fav.setAttribute('aria-pressed',favorites.includes(id));renderFav()});
c.querySelector('.btn-agregar').addEventListener('click',()=>{const old=cart.find(x=>x.id===id);if(old)old.cantidad++;else cart.push({id,nombre:name,precio:price,cantidad:1});save(KEY_CART,cart);renderCart()})});
function renderFav(){const ul=document.getElementById('lista-favoritos'),none=document.getElementById('sin-favoritos');if(!ul)return;ul.innerHTML='';cards.filter(c=>favorites.includes(Number(c.dataset.id))).forEach(c=>{const li=document.createElement('li');li.textContent=c.querySelector('h3').textContent;ul.append(li)});none.hidden=ul.children.length>0}
function renderCart(){const ul=document.getElementById('carrito-lista'),none=document.getElementById('carrito-vacio'),total=document.getElementById('carrito-total'),count=document.getElementById('carrito-contador');if(!ul)return;ul.innerHTML='';let sum=0,n=0;cart.forEach(item=>{sum+=item.precio*item.cantidad;n+=item.cantidad;const li=document.createElement('li');li.className='carrito-item';const label=document.createElement('span');label.textContent=item.nombre+' × '+item.cantidad;const amount=document.createElement('strong');amount.textContent='$'+(item.precio*item.cantidad).toFixed(2);const remove=document.createElement('button');remove.textContent='−';remove.className='cantidad-btn';remove.type='button';remove.addEventListener('click',()=>{item.cantidad--;if(item.cantidad<=0)cart=cart.filter(x=>x.id!==item.id);save(KEY_CART,cart);renderCart()});li.append(label,amount,remove);ul.append(li)});none.hidden=cart.length>0;total.textContent='$'+sum.toFixed(2)+' MXN';count.textContent=n;save(KEY_CART,cart)}
document.getElementById('btn-vaciar')?.addEventListener('click',()=>{cart=[];save(KEY_CART,cart);renderCart()});
renderFav();renderCart();
