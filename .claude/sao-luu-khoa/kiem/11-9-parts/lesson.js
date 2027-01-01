const S = (slots, rps, ms) => ({ slots, rps, ms });
const C = (from, to, timeout, tries = 1, more = {}) => ({ from, to, timeout, tries, ...more });
const G = { services: { gateway: S(1000,500,5), home: S(100,150,20), search: S(100,100,30), cart: S(100,100,15), checkout: S(60,20,40),
  product: S(200,330,10), recommend: S(100,330,30), inventory: S(100,120,10), payment: S(50,20,100), user: S(200,520,5) },
 calls: [ C("gateway","user",10000), C("gateway","home",10000,1,{share:.3}), C("gateway","search",10000,1,{share:.2}), C("gateway","cart",10000,1,{share:.16}), C("gateway","checkout",10000,1,{share:.04}),
  C("home","product",2000,3), C("search","product",2000,3), C("cart","product",2000,3,{share:.8}), C("cart","inventory",2000,3,{optional:true}),
  C("checkout","cart",3000,2), C("checkout","inventory",2000,3), C("checkout","payment",3000), C("checkout","user",2000,3),
  C("product","recommend",5000,1,{optional:true}) ] };
