const clean=(value,max)=>typeof value==="string"?value.trim().slice(0,max):"";
function validate(body){
  if(!body||typeof body!=="object"||Array.isArray(body)) throw Error("Entrada inválida");
  const score=Number(body.score);
  if(body.score===""||body.score==null||!Number.isInteger(score)||score<0||score>10) throw Error("Nota inválida");
  const feedback=clean(body.feedback,1800), ratings=clean(body.ratings,1200);
  const combined=feedback+" "+ratings;
  if(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|(?:\d[\s().+-]*){10,}/i.test(combined)) throw Error("Remova contatos e documentos antes de continuar");
  return {score,feedback,ratings};
}
module.exports={validate};
