(() => {
  const baseWorks=window.GURU_INITIAL_WORKS||[];
  const loadSaved=()=>{try{return JSON.parse(localStorage.getItem('guruWorks')||'null')}catch{return null}};
  const saved=loadSaved();
  let works=Array.isArray(saved)?[...baseWorks.map(base=>({...base,...(saved.find(item=>item.id===base.id)||{})})),...saved.filter(item=>!baseWorks.some(base=>base.id===item.id))]:baseWorks;
  const id=new URLSearchParams(window.location.search).get('id');
  const work=works.find(item=>item.id===id);
  const money=n=>'₹'+Number(n||6000).toLocaleString('en-IN');
  const imageSource=image=>/^(data:|https?:|\/)/.test(image||'')?image:'public/artworks/'+encodeURIComponent(image||'IMG_1383.JPG');
  const set=(selector,value)=>{const node=document.querySelector(selector);if(node&&value!==undefined)node.textContent=String(value)};
  if(!work){
    document.querySelector('#paintingTitle').textContent='Painting not found';
    document.querySelector('#paintingDescription').textContent='This artwork may have moved. Return to the collection to choose a painting.';
    document.querySelector('#paintingImage').hidden=true;
    document.title='Painting not found — Sketchy Guru';
    return;
  }
  const image=document.querySelector('#paintingImage');
  image.src=imageSource(work.image);
  image.alt=work.title+' — original painting by Guru';
  set('#paintingTitle',work.title);
  set('#paintingPrice',money(6000));
  set('#paintingDescription',work.description);
  set('#paintingMedium',work.medium);
  set('#paintingSize',work.size);
  set('#paintingYearFact',work.year);
  set('#paintingYear','ORIGINAL WORK · '+work.year);
  const position=baseWorks.findIndex(item=>item.id===work.id);
  set('#paintingIndex','SKETCHY GURU · WORK '+String(position>=0?position+1:works.indexOf(work)+1).padStart(2,'0')+' / '+String(works.length).padStart(2,'0'));
  const contact=document.querySelector('#paintingContact');
  contact.href='https://wa.me/917057198673?text='+encodeURIComponent('Hello Guru, I would like to ask about '+work.title);
  document.title=work.title+' — Sketchy Guru';
  fetch('/api/works',{cache:'no-store'}).then(response=>response.ok?response.json():null).then(data=>{
    if(data&&data.availability&&Object.prototype.hasOwnProperty.call(data.availability,work.id)){
      set('#paintingAvailability',data.availability[work.id]?'Available':'Sold');
    }
  }).catch(()=>{});
})();
