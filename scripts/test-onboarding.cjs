const {JSDOM}=require('jsdom')
const dom=new JSDOM('<!doctype html><body></body>',{url:'https://operators-playbook.vercel.app/'})
for(const k of ['window','document','location','history','sessionStorage','HTMLElement','Node','Event','CustomEvent'])global[k]=dom.window[k]
window.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){}})
window.scrollTo=HTMLElement.prototype.scrollIntoView=()=>{}
const React=require('react'),{render,fireEvent,cleanup,screen}=require('@testing-library/react')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const output=buildSync({stdin:{contents:"export {default as Workspace} from './app/workspace';export {default as Provider} from './app/coach-context';export {default as Intake} from './app/diagnostic/intake';export * from './lib/diagnostic';",resolveDir:process.cwd()},platform:'node',bundle:true,packages:'external',loader:{'.css':'empty'},jsx:'automatic',write:false})
const bundled={exports:{}}
new Function('module','require',output.outputFiles[0].text)(bundled,require)
const app=bundled.exports
let signed=false
global.fetch=async(path,opts)=>{assert(!opts?.method||opts.method==='GET');return Response.json({records:[],name:'Fixture',profile:null},{status:signed?200:401})}
function open(path,Component=app.Workspace){cleanup();history.replaceState(null,'',path);render(React.createElement(app.Provider,null,React.createElement(Component)))}
async function test(){
 open('/');await screen.findByText('Start my diagnostic →');assert.equal(document.querySelector('nav'),null)
 const sample={...app.emptyIntake(),role:'Owner / founder',team:'2–5',goal:'Following up on estimates',weeklyHours:'40',hourlyValue:'100'}
 for(const a of app.areas){sample.hours[a.id]=a.id==='followthrough'?'5':'0';sample.habits[a.id]=1}
 sessionStorage.setItem('operator-diagnostic',JSON.stringify(sample))
 open('/diagnostic',app.Intake);await screen.findByText('Sign in to share my assessment →')
 const target=screen.getByText('Try Follow-Through →').getAttribute('href')
 assert.equal(screen.getByText('$500').textContent,'$500')
 open(target);const notes=await screen.findByLabelText('Your notes')
 const source='Follow up with the customer about the quote for Friday.'
 fireEvent.change(notes,{target:{value:source}})
 assert(screen.getByLabelText('Your working prompt').value.includes(source))
 const resume=screen.getByText('Sign in to continue and save →')
 const returnTo=new URL(resume.href).searchParams.get('return_to')
 assert.equal(returnTo,'/?workspace=1&lesson=followthrough&resume=1#powers')
 resume.addEventListener('click',event=>event.preventDefault())
 fireEvent.click(resume)
 assert.equal(sessionStorage.getItem('preview:followthrough'),source)
 signed=true
 open(returnTo)
 assert.equal((await screen.findByPlaceholderText(/Paste the real notes/)).value,source)
 await screen.findByText(/Step 1 of 5/)
 assert.equal(sessionStorage.getItem('preview:followthrough'),null)
 open('/diagnostic',app.Intake);await screen.findByText('Share my assessment →');assert.equal(screen.queryByText(/Sign in to share/),null)
 open('/?workspace=1#today');await screen.findByText('Start this mission →')
 assert(screen.getByText(/Related lesson/).href.endsWith('/learn#2.4'))
 fireEvent.click(screen.getByText('Commitments',{exact:false,selector:'button'}))
 assert.equal(location.hash,'#commitments');await screen.findAllByText('Add commitment')
 cleanup();console.log('PASS guest, report, prompt, draft restoration, signed-in sharing, dashboard and navigation')
}
test().catch(e=>{console.error(e.message.slice(0,420),e.stack.slice(-440));process.exitCode=1})
