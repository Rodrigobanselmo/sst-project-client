// Parse display literals and their <del> ancestry; never execute downloaded JavaScript.
const fs=require('fs'),ts=require(process.cwd()+'/node_modules/typescript');
const code=fs.readFileSync('/private/tmp/sst-official-sources/portal-main.js','utf8');
const source=ts.createSourceFile('portal.js',code,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
const groups=new Map(),texts=[];
function groupFor(n){let child=n;for(let parent=n.parent;parent;child=parent,parent=parent.parent){if(ts.isArrayLiteralExpression(parent)&&parent.elements.length>500){let g=groups.get(parent);if(!g){g={indices:new Map(parent.elements.map((el,i)=>[el,i])),deleted:[]};groups.set(parent,g);}return {g,index:g.indices.get(child)};}}return null;}
function visit(n){
 if(ts.isCallExpression(n)){
  const name=n.expression.getText(source);
  if(name==='yi'&&n.arguments[5]&&ts.isStringLiteral(n.arguments[5])&&n.arguments[5].text==='del'){
   const group=groupFor(n);if(group){const children=Number(n.arguments[4].getText(source));group.g.deleted.push([group.index+1,group.index+children]);}
  }
  if(name==='Dt'&&n.arguments[2]&&ts.isArrayLiteralExpression(n.arguments[2]))for(const x of n.arguments[2].elements)if(ts.isStringLiteral(x)){texts.push({text:x.text,pos:n.pos,group:groupFor(n)});}
 }
 ts.forEachChild(n,visit);
}
visit(source);
const result=texts.map(t=>({text:t.text,pos:t.pos,deleted:!!t.group&&t.group.g.deleted.some(([a,b])=>t.group.index>=a&&t.group.index<=b)}));
fs.writeFileSync('/private/tmp/sst-official-sources/in-visible-texts.json',JSON.stringify(result));
console.log('Parsed official display text nodes:',result.length,'deleted:',result.filter(t=>t.deleted).length);
