const {test}=require("node:test");
const assert=require("node:assert/strict");
const {validate}=require("../lib/validation");
test("accepts score and feedback",()=>assert.deepEqual(validate({score:8,feedback:"Boa estrutura"}),{score:8,feedback:"Boa estrutura",ratings:""}));
test("rejects missing and invalid score",()=>{for(const score of ["",null,11,-1,7.2])assert.throws(()=>validate({score}))});
test("rejects obvious contact details",()=>assert.throws(()=>validate({score:8,feedback:"a@example.com"})));
