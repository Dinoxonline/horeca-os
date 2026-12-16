export const providers = {
  "pay": {
    "label": "PAY.nl",
    "channels": [
      "tap",
      "terminal",
      "online"
    ],
    "app": "PAY.POS",
    "docs": "https://developer.pay.nl/docs/inperson"
  },
  "mollie": {
    "label": "Mollie",
    "channels": [
      "tap",
      "terminal",
      "online"
    ],
    "app": "Mollie Tap",
    "docs": "https://docs.mollie.com/docs/mobile-solutions"
  }
};

export function createRegister(){
  return {mode:"simulation",billCents:15800,enabled:["pay","mollie"],preferred:"pay",channel:"tap",payments:[],sequence:0,error:""};
}

export function remainingCents(s){return s.billCents-s.payments.filter(p=>p.status==="paid").reduce((n,p)=>n+p.amountCents,0);}

export function activePayment(s){return s.payments.find(p=>p.status==="pending"||p.status==="unknown")||null;}

export function parseEuro(value){
  const str=String(value).trim();
  if(!/^\d{1,6}(?:[.,]\d{1,2})?$/.test(str))return null;
  const [whole,fraction=""]=str.replace(",",".").split(".");
  const cents=Number(whole)*100+Number(fraction.padEnd(2,"0"));
  return Number.isSafeInteger(cents)&&cents>0?cents:null;
}

export function transition(s,a){
  const fail=error=>({...s,error});
  const busy=activePayment(s);
  const known=key=>Object.prototype.hasOwnProperty.call(providers,key);
  const clean={...s,error:""};
  switch(a.type){
    case "enable":{
      if(busy)return fail("Controleer eerst de lopende testbetaling.");
      if(!known(a.provider))return fail("Onbekende betaalprovider.");
      const enabled=a.enabled?[...new Set([...s.enabled,a.provider])]:s.enabled.filter(p=>p!==a.provider);
      if(!enabled.length)return fail("Laat minstens één betaalprovider beschikbaar.");
      const preferred=enabled.includes(s.preferred)?s.preferred:enabled[0];
      return {...clean,enabled,preferred,channel:providers[preferred].channels.includes(s.channel)?s.channel:providers[preferred].channels[0]};
    }
    case "preferred":
      if(busy)return fail("Er loopt nog een testbetaling.");
      if(!s.enabled.includes(a.provider))return fail("Deze provider is uitgeschakeld.");
      return {...clean,preferred:a.provider,channel:providers[a.provider].channels.includes(s.channel)?s.channel:providers[a.provider].channels[0]};
    case "channel":
      if(busy)return fail("Er loopt nog een testbetaling.");
      if(!providers[s.preferred]?.channels.includes(a.channel))return fail("Onbekende betaalwijze.");
      return {...clean,channel:a.channel};
    case "start":{
      if(busy)return fail("Er loopt nog een testbetaling. Start geen tweede betaling.");
      if(Object.prototype.hasOwnProperty.call(a,"provider")||Object.prototype.hasOwnProperty.call(a,"preferred")||Object.prototype.hasOwnProperty.call(a,"selected"))return fail("De betaalroute is centraal ingesteld.");
      if(!s.enabled.includes(s.preferred)||!providers[s.preferred]?.channels.includes(s.channel))return fail("Deze betaalwijze is niet beschikbaar.");
      const amountCents=parseEuro(a.amount);
      if(!amountCents||amountCents>remainingCents(s))return fail("Vul een geldig bedrag in dat niet hoger is dan het openstaande bedrag.");
      const sequence=s.sequence+1;
      const payment={id:"TEST-"+sequence,provider:s.preferred,channel:s.channel,amountCents,currency:"EUR",status:"pending",mode:"simulation"};
      return {...clean,sequence,payments:[...s.payments,payment]};
    }
    case "result":{
      if(!busy||busy.id!==a.id)return fail("Geen overeenkomende lopende testbetaling.");
      if(!["paid","failed","cancelled","unknown"].includes(a.status))return fail("Onbekende status.");
      if(a.provider!==busy.provider||a.amountCents!==busy.amountCents||a.currency!==busy.currency)return fail("Betaalgegevens komen niet overeen; rekening blijft open.");
      return {...clean,payments:s.payments.map(p=>p.id===busy.id?{...p,status:a.status}:p)};
    }
    case "reset":
      if(busy)return fail("Rond eerst de lopende testbetaling af.");
      return {...createRegister(),sequence:s.sequence,enabled:s.enabled,preferred:s.preferred};
    default:return fail("Onbekende actie.");
  }
}

export function staffTransition(s,a){
  if(!["channel","start"].includes(a.type))return {...s,error:"Deze actie is alleen voor de backoffice of testbediening."};
  return transition(s,a);
}

export function staffView(s){
  const publicPayment=p=>({id:p.id,channel:p.channel,amountCents:p.amountCents,status:p.status});
  const pending=activePayment(s);
  return {billCents:s.billCents,remaining:remainingCents(s),channels:[...(providers[s.preferred]?.channels||[])],channel:s.channel,pending:pending?publicPayment(pending):null,payments:s.payments.map(publicPayment),error:s.error};
}
