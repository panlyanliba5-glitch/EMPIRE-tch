// EMPIRE TECH - Nouveau parcours : Infos -> Domaine -> Type -> Description -> Confidentialité -> Notification -> Admin Central
let client = {};
let salon = '', typeBesoin = '';
const CENTRAL_PHONE = '237686769509';
const ADMIN_PASSWORD = "686769509";
let currentFilter = 'Tous';

document.getElementById('dateNDA').innerText = new Date().toLocaleDateString('fr-FR');

// PAGES UNE PAR UNE
function showPage(pageId){
  ['pageAccueil','page1','page2','page3','page4','page5','page6'].forEach(id=>{
    let el = document.getElementById(id);
    if(el){ el.classList.add('hidden'); el.classList.remove('page-active'); }
  });
  let page = document.getElementById(pageId);
  page.classList.remove('hidden'); page.classList.add('page-active');
  let progress = document.getElementById('progressBar');
  let map = {'page1':1,'page2':2,'page3':3,'page4':4,'page5':5,'page6':5};
  if(pageId === 'pageAccueil'){ progress.classList.add('hidden'); }
  else { progress.classList.remove('hidden'); let num = map[pageId]||1; document.getElementById('progressFill').style.width = (num*20)+'%'; document.getElementById('progressLabel').innerText = 'Étape '+num+' sur 5'; document.getElementById('progressPourcent').innerText = (num*20)+'%'; }
  window.scrollTo({top:0, behavior:'smooth'});
}

function showSite(partie){
  if(partie === 'client'){ document.getElementById('partieClient').classList.remove('hidden'); document.getElementById('partieAdmin').classList.add('hidden'); }
  else { document.getElementById('partieClient').classList.add('hidden'); document.getElementById('partieAdmin').classList.remove('hidden'); window.scrollTo({top:0, behavior:'smooth'}); }
}
// Accès Admin secret : #admin ou 5 clics sur logo
let clicksLogo = 0;
document.getElementById('logoSecret').addEventListener('click', ()=>{ clicksLogo++; if(clicksLogo>=5){ showSite('admin'); clicksLogo=0; } });
document.getElementById('pointSecret').addEventListener('click', ()=>{ showSite('admin'); });
if(window.location.hash === '#admin'){ showSite('admin'); }

// PAGE 1 -> PAGE 2
function goSalon(){
  let nom = document.getElementById('nom').value.trim();
  let prenom = document.getElementById('prenom').value.trim();
  let quartier = document.getElementById('quartier').value.trim();
  let profession = document.getElementById('profession').value.trim();
  let tel = document.getElementById('tel').value.trim();
  let email = document.getElementById('email').value.trim();
  if(!nom || !prenom || !quartier || !profession || !tel || !email){ alert('Remplis tout : Nom, Prénom, Quartier, Profession, Téléphone, Email.'); return; }
  client = { nom, prenom, quartier, profession, tel, email, date: new Date().toLocaleString('fr-FR') };
  localStorage.setItem('empire_client', JSON.stringify(client));
  showPage('page2');
}

// PAGE 2 : 3 OPTIONS - 1 SEUL CLIC, PASSE À SA PAGE
function choisirSalon(el, nomSalon){
  // Sécurité : Salon Administrateur interdit au client
  if(nomSalon === 'Salon Administrateur'){ alert('⛔ Le Salon Administrateur est réservé à l\'équipe. Vous ne pouvez pas y adhérer.'); return; }
  document.querySelectorAll('#page2 .salon').forEach(s=>s.classList.remove('selected'));
  el.classList.add('selected');
  salon = nomSalon;
  client.salon = salon;
  document.getElementById('salonChoisi').innerText = 'Domaine choisi : ' + salon + ' | Cliquez sur Continuer pour voir les options de ce domaine.';
}
function goTypeBesoin(){
  if(!salon){ alert('Choisissez UN domaine : Électricité Bâtiment, Électricité ou Réseaux IT.'); return; }
  document.getElementById('typeSub').innerText = 'Domaine choisi : ' + salon + ' | Maintenant choisissez le type d\'intervention pour ce domaine.';
  showPage('page3');
}

// PAGE 3 : 4 OPTIONS - 1 SEUL CLIC
function choisirType(el, type){
  document.querySelectorAll('#page3 .salon').forEach(s=>s.classList.remove('selected'));
  el.classList.add('selected');
  typeBesoin = type;
  client.typeBesoin = type;
  document.getElementById('typeChoisi').innerText = 'Type choisi : ' + type + ' pour ' + salon;
}
function goDescription(){
  if(!typeBesoin){ alert('Choisissez UN type : Installation, Dépannage, Maintenance ou Réhabilitation.'); return; }
  document.getElementById('descSub').innerText = 'Domaine : ' + salon + ' | Type : ' + typeBesoin + ' | Décrivez en détail.';
  // Pré-remplit la zone de travail avec le quartier du client
  if(!document.getElementById('zoneTravail').value) document.getElementById('zoneTravail').value = client.quartier || '';
  showPage('page4');
}

// PAGE 4 : DESCRIPTION COMPLÈTE -> PAGE 5 CONFIDENTIALITÉ
function goConfidentialite(){
  let besoin = document.getElementById('besoinDetail').value.trim();
  let zone = document.getElementById('zoneTravail').value.trim();
  let resultat = document.getElementById('resultatAttendu').value.trim();
  let delai = document.getElementById('delaiLivrable').value;
  if(!besoin || !zone || !resultat || !delai){ alert('Remplis tout : Besoin détaillé, Zone de travail, Résultat attendu, Délai du livrable.'); return; }
  client.besoinDetail = besoin;
  client.zoneTravail = zone;
  client.resultatAttendu = resultat;
  client.delaiLivrable = delai;
  client.budget = document.getElementById('budget').value;
  // Sauvegarde dans la base de données
  let all = JSON.parse(localStorage.getItem('empire_all_clients') || '[]');
  all.push(client);
  localStorage.setItem('empire_all_clients', JSON.stringify(all));
  localStorage.setItem('empire_demande', JSON.stringify(client));
  document.getElementById('recapDemande').innerHTML = '<b>Récapitulatif - Ne sera pas divulgué</b><br>👤 '+client.prenom+' '+client.nom+' - '+client.profession+'<br>📍 Quartier : '+client.quartier+' | Zone de travail : '+zone+'<br>🏷️ Domaine : '+salon+' | Type : '+typeBesoin+'<br>📅 Délai livrable : '+delai+'<br>📌 Besoin : '+besoin.substring(0,120)+'...';
  showPage('page5'); initSign();
}

// PAGE 5 : SIGNATURE ACCORD -> PAGE 6 NOTIFICATION ADMIN CENTRAL
let canvas, ctx, drawing=false, hasSign=false;
function initSign(){
  canvas=document.getElementById('signature'); ctx=canvas.getContext('2d');
  canvas.width=canvas.offsetWidth; canvas.height=140;
  ctx.strokeStyle='#0A1E4A'; ctx.lineWidth=2; ctx.lineCap='round';
  let pos=e=>{let r=canvas.getBoundingClientRect(); let t=e.touches?e.touches[0]:e; return {x:t.clientX-r.left, y:t.clientY-r.top}};
  canvas.onmousedown=e=>{drawing=true; hasSign=true; let p=pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y)};
  canvas.onmousemove=e=>{if(!drawing) return; let p=pos(e); ctx.lineTo(p.x,p.y); ctx.stroke()};
  canvas.onmouseup=()=>drawing=false;
  canvas.ontouchstart=e=>{e.preventDefault(); drawing=true; hasSign=true; let p=pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y)};
  canvas.ontouchmove=e=>{e.preventDefault(); if(!drawing) return; let p=pos(e); ctx.lineTo(p.x,p.y); ctx.stroke()};
  canvas.ontouchend=()=>drawing=false;
}
function clearSign(){ ctx.clearRect(0,0,canvas.width,canvas.height); hasSign=false; }
function signerAccord(){
  if(!document.getElementById('checkNDA').checked){ alert('Coche l\'accord de confidentialité.'); return; }
  if(!hasSign){ alert('Signe dans le cadre.'); return; }
  let ns=document.getElementById('nomSign').value.trim();
  if(!ns){ alert('Recopie ton Nom + Prénom.'); return; }
  // Marque comme signé dans la base
  let all = JSON.parse(localStorage.getItem('empire_all_clients') || '[]');
  let idx = all.findIndex(c=>c.tel===client.tel && c.besoinDetail===client.besoinDetail);
  if(idx !== -1){ all[idx].accordSigne = true; all[idx].dateSignature = new Date().toLocaleString('fr-FR'); all[idx].nomSign = ns; localStorage.setItem('empire_all_clients', JSON.stringify(all)); }
  // NOTIFICATION SUR LE SITE
  document.getElementById('notifText').innerHTML = 'Merci <b>'+client.prenom+' '+client.nom+'</b>, votre demande a été bien reçue.<br><br>🔔 <b>Vous recevrez le contact de l\'Admin Central pour la constitution de votre devis.</b><br><br>Domaine : '+salon+' | Type : '+typeBesoin+'<br>Zone de travail : '+client.zoneTravail+'<br>Délai livrable : '+client.delaiLivrable+'<br><br>Admin Central : <b>686 76 95 09</b> - Il vous contactera très vite sur votre numéro <b>'+client.tel+'</b> et votre email <b>'+client.email+'</b>.<br>Ne divulguez pas les infos du devis, comme convenu dans l\'accord de confidentialité.';
  // Envoie aussi sur WhatsApp Central en arrière-plan
  let msg = 'NOUVELLE DEMANDE EMPIRE TECH ✅\nClient: '+client.prenom+' '+client.nom+' ('+client.profession+')\nTel: '+client.tel+' | Email: '+client.email+'\nQuartier: '+client.quartier+' | Zone travail: '+client.zoneTravail+'\nDomaine: '+salon+' | Type: '+typeBesoin+'\nDélai livrable: '+client.delaiLivrable+'\nBesoin: '+client.besoinDetail+'\nRésultat attendu: '+client.resultatAttendu+'\nAccord confidentialité signé par: '+ns;
  window.open('https://wa.me/'+CENTRAL_PHONE+'?text='+encodeURIComponent(msg),'_blank');
  showPage('page6');
}

// SALON ADMINISTRATEUR - BASE DE DONNÉES
function loginAdmin(){
  let p = document.getElementById('pass').value.trim();
  if(p === ADMIN_PASSWORD){ document.getElementById('loginAdmin').classList.add('hidden'); document.getElementById('dashboardAdmin').classList.remove('hidden'); renderAdmin(); }
  else { document.getElementById('loginError').innerText = '❌ Mot de passe incorrect. Essaie 686769509'; }
}
function logoutAdmin(){ document.getElementById('loginAdmin').classList.remove('hidden'); document.getElementById('dashboardAdmin').classList.add('hidden'); document.getElementById('pass').value=''; showSite('client'); }
document.getElementById('pass').addEventListener('keypress', e=>{ if(e.key==='Enter') loginAdmin(); });
function getAll(){ return JSON.parse(localStorage.getItem('empire_all_clients') || '[]'); }
function saveAll(list){ localStorage.setItem('empire_all_clients', JSON.stringify(list)); }
function filterSalon(f, btn){ currentFilter = f; document.querySelectorAll('.filters button').forEach(b=>b.classList.remove('active')); if(btn) btn.classList.add('active'); renderAdmin(); }
function renderAdmin(){
  let list = getAll();
  let q = (document.getElementById('search')?.value || '').toLowerCase();
  document.getElementById('totalClients').innerText = list.length;
  document.getElementById('totalBat').innerText = list.filter(c=>c.salon==='Électricité Bâtiment').length;
  document.getElementById('totalElec').innerText = list.filter(c=>c.salon==='Électricité Industrielle').length;
  document.getElementById('totalRes').innerText = list.filter(c=>c.salon==='Réseaux IT').length;
  document.getElementById('totalInstall').innerText = list.filter(c=>c.typeBesoin==='Installation').length;
  document.getElementById('totalDepan').innerText = list.filter(c=>c.typeBesoin==='Dépannage').length;
  document.getElementById('totalMaint').innerText = list.filter(c=>c.typeBesoin==='Maintenance').length;
  let filtered = list.filter(c=>{
    if(currentFilter==='Tous') return true;
    if(currentFilter==='Installation' || currentFilter==='Dépannage' || currentFilter==='Maintenance' || currentFilter==='Réhabilitation'){ return c.typeBesoin===currentFilter; }
    return c.salon===currentFilter;
  }).filter(c=>{
    if(!q) return true;
    return ( (c.nom||'')+' '+(c.prenom||'')+' '+(c.tel||'')+' '+(c.email||'')+' '+(c.quartier||'')+' '+(c.zoneTravail||'')+' '+(c.besoinDetail||'')+' '+(c.salon||'')+' '+(c.typeBesoin||'')).toLowerCase().includes(q);
  });
  let tbody = document.getElementById('tbody');
  if(filtered.length===0){ tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:30px;color:#888">Aucun client pour le moment.<br>Teste en faisant une demande complète ou clique sur "Ajouter client démo".</td></tr>'; return; }
  tbody.innerHTML = filtered.map((c)=>{
    let badge = c.salon==='Électricité Bâtiment' ? 'bg-bat' : c.salon==='Électricité Industrielle' ? 'bg-ind' : 'bg-res';
    return `<tr>
      <td><b>${c.prenom||''} ${c.nom||''}</b><br>💼 ${c.profession||''}<br>📞 ${c.tel||''}<br>📧 ${c.email||''}<br>📍 Quartier : ${c.quartier||''}<br><small style="color:#888">${c.date||''}</small></td>
      <td><span class="badge-salon ${badge}">${c.salon||''}</span><br><b>Type : ${c.typeBesoin||''}</b><br><small>💰 ${c.budget||''}</small><br>${c.accordSigne ? '<span class="badge-contrat">✅ Accord signé</span><br><small>Signé : '+(c.dateSignature||'')+'</small>' : '<span class="badge-attente">⏳ Accord non signé</span>'}</td>
      <td><b>Besoin :</b> ${c.besoinDetail||''}<br><b>Zone de travail :</b> ${c.zoneTravail||''}<br><b>Résultat attendu :</b> ${c.resultatAttendu||''}</td>
      <td><b>${c.delaiLivrable||''}</b><br><small>Quartier / Zone :<br>${c.zoneTravail||''}</small></td>
      <td>
        <a class="mini-btn mini-green" target="_blank" href="https://wa.me/237${(c.tel||'').replace(/[^0-9]/g,'').slice(-9)}?text=${encodeURIComponent('Bonjour '+c.prenom+' '+c.nom+', je suis l\'Admin Central EMPIRE TECH (686 76 95 09). Pour votre demande : '+(c.salon||'')+' - '+(c.typeBesoin||'')+' à '+ (c.zoneTravail||'')+'. Je constitue votre devis.')}">💬 Contacter - Admin Central</a>
        <a class="mini-btn mini-navy" href="tel:+237${(c.tel||'').replace(/[^0-9]/g,'').slice(-9)}">📞 Appeler</a>
        <a class="mini-btn mini-green" target="_blank" href="mailto:${c.email||''}?subject=Devis EMPIRE TECH - ${c.salon||''} ${c.typeBesoin||''}">📧 Email</a>
        <button class="mini-btn mini-red" style="cursor:pointer" onclick="deleteClient(${list.indexOf(c)})">🗑️ Supprimer</button>
      </td>
    </tr>`;
  }).join('');
}
function deleteClient(idx){ if(!confirm('Supprimer ce client ?')) return; let list = getAll(); list.splice(idx,1); saveAll(list); renderAdmin(); }
function clearAll(){ if(!confirm('Effacer TOUS les clients ?')) return; localStorage.removeItem('empire_all_clients'); renderAdmin(); }
function addDemo(){
  let list = getAll();
  list.push(
    {prenom:'Pan', nom:'Nliba', quartier:'Akwa - Douala', profession:'Commerçant', tel:'690 11 22 33', email:'pan@test.com', salon:'Électricité Bâtiment', typeBesoin:'Installation', besoinDetail:'Installation complète villa R+1, 4 chambres, coffret BT aux normes', zoneTravail:'Akwa - Rue Joffre, Douala', resultatAttendu:'Maison alimentée sans coupure, éclairage LED partout', delaiLivrable:'2026-12-30', budget:'500 000 - 2 000 000 FCFA', accordSigne:true, dateSignature:new Date().toLocaleString('fr-FR'), date:new Date().toLocaleString('fr-FR')},
    {prenom:'Marie', nom:'Essono', quartier:'Deïdo - Douala', profession:'Directrice', tel:'690 44 55 66', email:'marie@test.com', salon:'Réseaux IT', typeBesoin:'Maintenance', besoinDetail:'Maintenance réseau bureau 20 postes, câblage RJ45 + baie', zoneTravail:'Deïdo - Immeuble 3ème étage', resultatAttendu:'Réseau stable sans coupure', delaiLivrable:'2026-12-25', budget:'100 000 - 500 000 FCFA', accordSigne:false, date:new Date().toLocaleString('fr-FR')}
  );
  saveAll(list); renderAdmin(); alert('Clients démo ajoutés !');
}
function exportCSV(){
  let list = getAll();
  let csv = 'Prenom;Nom;Profession;Telephone;Email;Quartier;Zone Travail;Domaine;Type Besoin;Besoin Detail;Resultat Attendu;Delai Livrable;Budget;Accord Signe;Date Demande\n';
  list.forEach(c=>{ csv += `"${c.prenom||''}";"${c.nom||''}";"${c.profession||''}";"${c.tel||''}";"${c.email||''}";"${c.quartier||''}";"${(c.zoneTravail||'').replace(/;/g,',')}";"${c.salon||''}";"${c.typeBesoin||''}";"${(c.besoinDetail||'').replace(/;/g,',')}";"${(c.resultatAttendu||'').replace(/;/g,',')}";"${c.delaiLivrable||''}";"${c.budget||''}";"${c.accordSigne?'OUI':'NON'}";"${c.date||''}"\n`; });
  let blob = new Blob(['\ufeff'+csv], {type:'text/csv'}); let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='EMPIRE_TECH_base_clients.csv'; a.click();
}
