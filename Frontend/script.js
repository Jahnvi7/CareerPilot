const $=id=>document.getElementById(id),get=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
let user=get('cp_user'),mode='login',file=null,skills=[],template='classic';
const userKey=key=>`cp_${user.email.toLowerCase()}_${key}`;
async function hashPassword(password){const bytes=new TextEncoder().encode(password);const digest=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,'0')).join('')}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2500)}
function auth(m){mode=m;$('nameWrap').hidden=m!=='register';$('authTitle').textContent=m==='register'?"Let's make it official.":"Your future looks good.";$('authSub').textContent=m==='register'?"Create your free account to build your next step.":"Sign in to pick up where your journey begins.";$('authSubmit').textContent=m==='register'?'Create account →':'Sign in →';$('switchText').innerHTML=m==='register'?'Already have an account? <button id="switchAuth" type="button">Sign in</button>':'New to CareerPilot? <button id="switchAuth" type="button">Create an account</button>';$('switchAuth').onclick=()=>auth(mode==='register'?'login':'register')}
function enter(){ $('landing').hidden=true;$('auth').hidden=true;$('successPage').hidden=true;$('app').hidden=false;$('welcome').textContent=(user.name||user.email.split('@')[0]).split(' ')[0];$('date').textContent=new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',weekday:'short'});loadResume();checklist();roadmap();loadProfile();go('dashboard')}
function showSuccess(){ $('landing').hidden=true;$('auth').hidden=true;$('app').hidden=true;$('successPage').hidden=false;$('successTitle').textContent=mode==='register'?'Account created successfully!':'Sign in successful!';$('successMessage').textContent=mode==='register'?'Your CareerPilot account is ready. You can now access your personal dashboard.':'Welcome back! Your personal CareerPilot workspace is ready.';$('successName').textContent=user.name||'CareerPilot user';$('successEmail').textContent=user.email; }
$('continueDashboard').onclick=enter;$('backHome').onclick=()=>{set('cp_user',null);user=null;$('successPage').hidden=true;$('landing').hidden=false};
$('switchAuth').onclick=()=>auth('register');document.querySelectorAll('[data-auth]').forEach(b=>b.onclick=()=>{ $('landing').hidden=true;$('app').hidden=true;$('successPage').hidden=true;$('auth').hidden=false;auth(b.dataset.auth); });$('authForm').onsubmit=async e=>{
 e.preventDefault();
 const email=$('email').value.trim().toLowerCase(),pass=$('password').value,users=get('cp_users',{}),submit=$('authSubmit');
 if(mode==='register'&&!$('name').value.trim())return toast('Enter your name.');
 if(pass.length<6)return toast('Password must be at least 6 characters.');
 submit.disabled=true;
 try{
  if(mode==='register'){
   if(users[email])return toast('Account already exists. Please sign in.');
   const account={name:$('name').value.trim(),passwordHash:await hashPassword(pass),createdAt:new Date().toISOString()};
   users[email]=account;set('cp_users',users);user={name:account.name,email};
  }else{
   const account=users[email];
   if(!account)return toast('No account found. Please create an account first.');
   const valid=account.passwordHash?account.passwordHash===await hashPassword(pass):account.pass===pass;
   if(!valid)return toast('Incorrect email or password.');
   if(!account.passwordHash){account.passwordHash=await hashPassword(pass);delete account.pass;set('cp_users',users)}
   user={name:account.name,email};
  }
  set('cp_user',user);$('authForm').reset();showSuccess();
 }catch(err){console.error(err);toast('Something went wrong. Please try again.')}finally{submit.disabled=false}
};
// Always start from the public landing page. A saved account must sign in again before opening its dashboard.
user=null;set('cp_user',null);$('landing').hidden=false;$('auth').hidden=true;$('successPage').hidden=true;$('app').hidden=true;
function go(id){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('.nav[data-page]').forEach(x=>x.classList.toggle('active',x.dataset.page===id));$('crumb').textContent=({dashboard:'Overview',builder:'Resume builder',analyzer:'Resume analyzer',career:'Career guidance',roadmap:'Learning roadmap',profile:'My Profile'})[id];$('sidebar').classList.remove('open');scrollTo(0,0)}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page));document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$('menu').onclick=()=>$('sidebar').classList.toggle('open');$('logout').onclick=()=>{set('cp_user',null);user=null;$('app').hidden=true;$('auth').hidden=true;$('successPage').hidden=true;$('landing').hidden=false;$('authForm').reset();};
const ids=['rName','rEmail','rPhone','rLocation','rSummary','rEducation','rSkills','rProjects'];function data(){return Object.fromEntries(ids.map(id=>[id,$(id).value.trim()]))}
function preview(){let d=data();$('pName').textContent=d.rName||'Your Name';$('pContact').textContent=[d.rEmail||'email@example.com',d.rPhone||'+91 00000 00000',d.rLocation||'Your City'].join(' · ');['Summary','Education','Skills','Projects'].forEach((x,i)=>$(('p'+x)).textContent=d[ids[[4,5,6,7][i]]]||['Your professional summary will appear here.','Your education details will appear here.','Your skills will appear here.','Your projects will appear here.'][i]);$('paper').className='paper '+template;checklist()}
function loadResume(){let d=get(userKey('resume'),{});ids.forEach(id=>$(id).value=d[id]||'');template=get(userKey('tpl'),'classic');document.querySelectorAll('.tpl').forEach(b=>b.classList.toggle('active',b.dataset.template===template));preview()}
ids.forEach(id=>$(id).addEventListener('input',preview));$('saveResume').onclick=()=>{set(userKey('resume'),data());toast('Resume details saved in this browser.');checklist()};$('reset').onclick=()=>{if(confirm('Clear all resume details?')){ids.forEach(id=>$(id).value='');set(userKey('resume'),{});preview();toast('Form reset.')}};document.querySelectorAll('.tpl').forEach(b=>b.onclick=()=>{template=b.dataset.template;set(userKey('tpl'),template);document.querySelectorAll('.tpl').forEach(x=>x.classList.toggle('active',x===b));preview()});$('download').onclick=()=>{if(!$('rName').value.trim())return toast('Add your name before downloading.');set(userKey('resume'),data());print()};
function checklist(){let d=data(),a=[['Personal details',!!(d.rName&&d.rEmail)],['Education',!!d.rEducation],['Skills',!!d.rSkills],['Projects',!!d.rProjects]],n=a.filter(x=>x[1]).length;$('count').textContent=n+'/4';$('bar').style.width=n*25+'%';$('checklist').innerHTML=a.map(x=>`<div>${x[1]?'<b>✓</b>':'○　'}${x[0]}</div>`).join('')}
$('file').onchange=e=>{file=e.target.files[0]||null;if(file&&(file.type!=='application/pdf'||file.size>5*1024*1024)){file=null;e.target.value='';$('filename').textContent='Choose a PDF file up to 5 MB';$('analyze').disabled=true;return}$('filename').textContent=file?file.name+' · '+Math.round(file.size/1024)+' KB':'No file selected yet';$('analyze').disabled=!file};$('analyze').onclick=()=>{if(!file)return;$('reportname').textContent='File selected: '+file.name;$('report').hidden=false;$('report').scrollIntoView({behavior:'smooth'});toast('Sample report created. Connect AI for real analysis.')};
$('skills').querySelectorAll('button').forEach(b=>b.onclick=()=>{b.classList.toggle('selected');skills.includes(b.textContent)?skills=skills.filter(x=>x!==b.textContent):skills.push(b.textContent)});
const roles=[['Frontend Developer',['HTML','CSS','JavaScript'],'Create responsive websites and user interfaces.',['HTML','CSS','JavaScript','UI']],['Python Developer',['Python','SQL'],'Build applications, APIs and automation tools.',['Python','SQL','Flask','APIs']],['DevOps / Cloud Engineer',['Linux','Cloud','Python'],'Help teams deploy, automate and operate software.',['Linux','Cloud','Automation','Git']],['Data Analyst',['SQL','Data Analysis','Python'],'Turn data into insights that support decisions.',['SQL','Python','Data','Charts']],['Cybersecurity Analyst',['Cybersecurity','Linux'],'Help protect systems, networks and information.',['Security','Linux','Networks']],['AI / ML Beginner',['Python','AI/ML','Data Analysis'],'Explore intelligent systems and data-driven models.',['Python','AI/ML','Data']]];
$('find').onclick=()=>{if(!skills.length&&!$('interest').value.trim())return toast('Select a skill or add an interest.');let matched=roles.map(r=>({...{name:r[0],desc:r[2],tags:r[3]},score:r[1].filter(s=>skills.includes(s)).length})).filter(r=>r.score).sort((a,b)=>b.score-a.score).slice(0,4);$('results').className='';$('results').innerHTML=matched.length?`<div class="matches"><small>YOUR MATCHES</small><h2>Career paths to explore</h2>${matched.map(r=>`<article class="match"><div class="matchtop"><small>SUGGESTED ROLE</small><span class="percent">${Math.min(96,60+r.score*12)}% skill match</span></div><h3>${r.name}</h3><p>${r.desc}</p><div class="tags">${r.tags.map(t=>`<span>${t}</span>`).join('')}</div></article>`).join('')}<p class="tiny">Simple skill matching demo, not a guaranteed job-fit score.</p></div>`:'<div class="resultempty"><h3>Try selecting a few technical skills.</h3></div>'};
const maps={frontend:['Frontend Developer pathway',['Web foundations|Learn HTML structure and semantic elements.','CSS & responsive design|Build layouts with Flexbox, Grid and mobile styles.','JavaScript essentials|Practice functions, DOM, events and async code.','Build real projects|Create a portfolio and interactive web app.','Git & collaboration|Use Git, GitHub and debugging practices.','Portfolio & interviews|Publish projects and prepare for internships.']],python:['Python Developer pathway',['Python fundamentals|Learn data types, loops, functions and conditions.','Object-oriented Python|Practice classes, modules and exceptions.','SQL & databases|Learn queries, joins and database design.','Backend with Flask / Django|Build routes, APIs and database connections.','Projects & testing|Create a useful app and publish code.','Job preparation|Practice Python problems and interview concepts.']],devops:['DevOps / Cloud Engineer pathway',['Linux fundamentals|Learn commands, files, permissions and processes.','Git & scripting|Use Git and automate with Bash or Python.','Networking & cloud|Understand IP, DNS, HTTP and cloud basics.','Containers & CI/CD|Learn Docker and automated pipelines.','Kubernetes & monitoring|Explore deployments, logs and monitoring.','End-to-end project|Deploy a containerized app and document the pipeline.']],data:['Data Analyst pathway',['Excel & data basics|Learn spreadsheets, cleaning and statistics.','SQL foundations|Practice filters, joins, grouping and subqueries.','Python for data|Use Pandas and NumPy to explore datasets.','Data visualization|Create clear charts and dashboards.','Portfolio projects|Analyze public datasets and explain insights.','Interview preparation|Practice SQL and case questions.']],cyber:['Cybersecurity Analyst pathway',['Computer & network basics|Understand operating systems, TCP/IP, DNS and ports.','Linux fundamentals|Practice commands, permissions and logs.','Security foundations|Learn threats, vulnerabilities and authentication.','Monitoring & tools|Explore defensive monitoring and incident response.','Practice labs|Use legal beginner labs and document learning.','Portfolio & certification|Create write-ups and prepare for entry roles.']]};
function roadmap(){let r=maps[$('role').value];$('roadtitle').textContent=r[0];$('timeline').innerHTML=r[1].map((s,i)=>{let [t,d]=s.split('|');return `<div class="step"><div class="number">0${i+1}</div><div class="stepcard"><small>STEP 0${i+1}</small><h3>${t}</h3><p>${d}</p></div></div>`}).join('')}$('role').onchange=roadmap;
// Per-user profile settings
function loadProfile(){
 const saved=get(userKey('profile'),{});
 $('profileName').value=saved.name||user.name||'';
 $('profileEmail').value=user.email;
 $('profilePhone').value=saved.phone||'';
 $('profileLocation').value=saved.location||'';
 $('profileEducation').value=saved.education||'';
 $('profileCareer').value=saved.career||'';
 updateProfileCard();
}
function updateProfileCard(){
 const name=$('profileName').value.trim()||user.name||user.email.split('@')[0];
 $('profileDisplayName').textContent=name;
 $('profileDisplayEmail').textContent=user.email;
 $('profileAvatar').textContent=name.charAt(0).toUpperCase();
}
$('profileName').addEventListener('input',updateProfileCard);
$('saveProfile').onclick=()=>{
 const profile={name:$('profileName').value.trim(),phone:$('profilePhone').value.trim(),location:$('profileLocation').value.trim(),education:$('profileEducation').value.trim(),career:$('profileCareer').value};
 if(!profile.name)return toast('Please enter your name.');
 set(userKey('profile'),profile);user.name=profile.name;set('cp_user',user);
 const users=get('cp_users',{});if(users[user.email]){users[user.email].name=profile.name;set('cp_users',users)}
 $('welcome').textContent=profile.name.split(' ')[0];updateProfileCard();toast('Your profile has been saved.');
};
$('profileLogout').onclick=()=>$('logout').click();
