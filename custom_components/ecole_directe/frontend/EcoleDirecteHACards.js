var Z=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),H=Z.prototype.html,Ze=Z.prototype.css,X=class extends Z{static get properties(){return{config:{},hass:{},header_title:{type:String},no_data_message:{type:String}}}getCardHeader(){let t=this.hass.states[this.config.entity].attributes;if(t){let e=typeof t.prenom=="string"&&t.prenom.length>0?t.prenom:t.nom_complet;return H`<div class="ed-card-header">
        ${this.header_title} ${e}
      </div>`}return H`<div class="ed-card-no-data">
      Veuillez choisir une autre entité
    </div>`}noDataMessage(){return H`<div class="ed-card-no-data">${this.no_data_message}</div>`}render(){return!this.config||!this.hass?H`<div class="ed-card-no-data">
        Veuillez configurer la carte
      </div>`:this.hass.states[this.config.entity]?(this.initCard(),H` <ha-card id="${this.config.entity}-card">
        ${this.config.display_header?this.getCardHeader():""}
        ${this.getCardContent()}
      </ha-card>`):H`<div class="ed-card-no-data">
      Veuillez choisir une autre entité
    </div>`}setConfig(t){if(!t.entity)throw new Error("Vous devez d\xE9finir une entit\xE9");this.config={...this.getDefaultConfig(),...t}}getItems(){let t=[],e=this.hass.states[this.config.entity];return e&&e.attributes[this.items_attribute_key]&&t.push(...e.attributes[this.items_attribute_key]),t}static get styles(){return Ze`
      .ed-card-header {
        text-align: center;
      }
      div {
        padding: 12px;
        font-weight: bold;
        font-size: 1em;
      }
      .ed-card-no-data {
        display: block;
        padding: 8px;
        text-align: center;
        font-style: italic;
      }
    `}},w=X;var Ee=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),y=Ee.prototype.html,Je=Ee.prototype.css;Date.prototype.getWeekNumber=function(){var r=new Date(+this);return r.setHours(0,0,0,0),r.setDate(r.getDate()+4-(r.getDay()||7)),Math.ceil(((r-new Date(r.getFullYear(),0,1))/864e5+1)/7)};function Qe(r,t){return r.getFullYear()===t.getFullYear()&&r.getMonth()===t.getMonth()&&r.getDate()===t.getDate()}var J=class extends w{constructor(){super(...arguments);this.lunchBreakRendered=!1}initCard(){}getEndedLessonsMode(){let e=this.config.ended_lessons;return e==="hide"||e==="hidden"||e==="cache"||e==="cach\xE9"?"hide":e==="dim"?"dim":e==="none"||e==="normal"?"none":this.config.hide_ended_lessons||this.config.hide_past_lessons?"hide":this.config.dim_ended_lessons===!1?"none":"dim"}getBreakRow(e,i){return y` <tr class="lunch-break ${i?"lesson-ended":""}">
      <td></td>
      <td><span></span></td>
      <td colspan="2">
        <span class="lesson-name">${e}</span>
      </td>
    </tr>`}getTimetableRow(e){let i=new Date().getTime(),s=Date.parse(e.start_at),a=Date.parse(e.end_at),o=this.getEndedLessonsMode(),n=o==="hide",l=o==="dim",p=y``;if(this.config.display_lunch_break&&e.is_afternoon&&!this.lunchBreakRendered){let d=s<i;n&&d||(p=this.getBreakRow("Repas",l&&d)),this.lunchBreakRendered=!0}let c=y`
      <tr
        class="${e.is_annule?"lesson-canceled":e.is_modifie?"lesson-modified":""} ${l&&a<i?"lesson-ended":""}"
      >
        <td>
          ${e.start_time}<br />
          ${e.end_time}
        </td>
        <td>
          <span style="background-color:${e.background_color}"></span>
        </td>
        <td>
          <span class="lesson-name">
            ${e.lesson}${e.remplace?y`<span class="lesson-replaced"> (remplace ${e.remplace})</span>`:""}
            ${e.is_modifie?y`<span class="lesson-modified-dot"></span>`:""}
          </span>
          ${this.config.display_classroom?y`<span class="lesson-classroom">
                ${e.salle?"Salle "+e.salle:""}
                ${e.salle&&this.config.display_teacher?", ":""}
              </span>`:""}
          ${this.config.display_teacher?y`<span class="lesson-teacher"> ${e.prof} </span>`:""}
        </td>
        <td>
          ${e.dispense?y`<span class="lesson-status">${e.dispense}</span>`:""}
        </td>
      </tr>
    `;return y`${p}${c}`}getFormattedDate(e){return new Date(e.start_at).toLocaleDateString("fr-FR",{weekday:"long",day:"2-digit",month:"2-digit"}).replace(/^(.)/,i=>i.toUpperCase())}getFormattedTime(e){return new Intl.DateTimeFormat("fr-FR",{hour:"numeric",minute:"numeric"}).format(new Date(e))}getDayHeader(e,i,s,a,o=!1){return y`<div class="ed-timetable-header">
      ${this.config.enable_slider?y`<span
            class="ed-timetable-header-arrow-left ${a===0?"disabled":""}"
            @click=${n=>this.changeDay("previous",n)}
            >←</span
          >`:""}
      <span class="ed-timetable-header-date"
        >${this.getFormattedDate(e)}</span
      >
      ${this.config.display_day_hours&&i&&s?y`<span class="ed-timetable-header-hours">
            ${this.getFormattedTime(i)} -
            ${this.getFormattedTime(s)}
          </span>`:""}
      ${this.config.enable_slider?y`<span
            class="ed-timetable-header-arrow-right ${o?"disabled":""}"
            @click=${n=>this.changeDay("next",n)}
            >→</span
          >`:""}
    </div>`}changeDay(e,i){if(i.preventDefault(),i.target.classList.contains("disabled"))return;let s=i.target.parentElement.parentElement,a=s.previousElementSibling&&s.previousElementSibling.classList.contains("ed-timetable-day-wrapper"),o=s.nextElementSibling&&s.nextElementSibling.classList.contains("ed-timetable-day-wrapper"),n=null;e==="previous"&&a?n=s.previousElementSibling:e==="next"&&o&&(n=s.nextElementSibling),n&&(s.classList.remove("active"),n.classList.add("active"),a=n.previousElementSibling&&n.previousElementSibling.classList.contains("ed-timetable-day-wrapper"),o=n.nextElementSibling&&n.nextElementSibling.classList.contains("ed-timetable-day-wrapper"),n.querySelector(".ed-timetable-header-arrow-left")?.classList.toggle("disabled",!a),n.querySelector(".ed-timetable-header-arrow-right")?.classList.toggle("disabled",!o))}findRelatedWeekEntity(e,i,s){if(!e)return null;let a=["semaine_en_cours","semaine_suivante","semaine_apres_suivante","aujourd_hui","demain","jour_suivant"],o=null;for(let p of a)if(e.includes(p)){let c=e.replace(p,i);if(this.hass?.states?.[c])return c;o||(o=c);break}let n=["_1","_2","_3","_today","_tomorrow","_next_day"],l=null;for(let p of n)if(e.endsWith(p)){let c=e.slice(0,-p.length)+s;if(this.hass?.states?.[c])return c;l||(l=c);break}if(this.hass?.states){let c=this.hass.states[e]?.attributes?.prenom;for(let d of Object.keys(this.hass.states))if(d.startsWith("sensor.")&&d.includes(i)){let f=this.hass.states[d];if(c&&f?.attributes?.prenom===c)return d}for(let d of Object.keys(this.hass.states))if(d.startsWith("sensor.")&&(d.endsWith(s)||d.includes(`timetable${s}`))){let f=this.hass.states[d];if(c&&f?.attributes?.prenom===c)return d}}return o||l}getEntities(){if(this.config.entities&&Array.isArray(this.config.entities)&&this.config.entities.length>0)return this.config.entities;let e=this.config.entity;if(!e)return[];let i=[e];if(Array.isArray(this.config.display_weeks)){for(let n of this.config.display_weeks)if(typeof n=="string"){if(n.startsWith("sensor."))i.includes(n)||i.push(n);else if(n.includes("suivante")&&!n.includes("apres")&&!n.includes("apr\xE8s")){let l=this.findRelatedWeekEntity(e,"semaine_suivante","_2");l&&!i.includes(l)&&i.push(l)}else if(n.includes("apres")||n.includes("apr\xE8s")){let l=this.findRelatedWeekEntity(e,"semaine_apres_suivante","_3");l&&!i.includes(l)&&i.push(l)}}}let s=Number(this.config.show_weeks||this.config.weeks||0),a=this.config.display_next_week===!0||s>=2,o=this.config.display_week_after_next===!0||s>=3;if(a){let n=this.findRelatedWeekEntity(e,"semaine_suivante","_2");n&&!i.includes(n)&&i.push(n)}if(o){let n=this.findRelatedWeekEntity(e,"semaine_apres_suivante","_3");n&&!i.includes(n)&&i.push(n)}return i}getCardHeader(){let e=this.config.entity||this.config.entities&&this.config.entities[0];if(e&&this.hass?.states?.[e]){let i=this.hass.states[e].attributes;if(i){let s=typeof i.prenom=="string"&&i.prenom.length>0?i.prenom:i.nom_complet;return y`<div class="ed-card-header">
          ${this.header_title} ${s}
        </div>`}}return super.getCardHeader()}render(){if(!this.config||!this.hass)return y`<div class="ed-card-no-data">
        Veuillez configurer la carte
      </div>`;let e=this.getEntities();if(e.length===0)return y`<div class="ed-card-no-data">
        Veuillez choisir une autre entité
      </div>`;let i=[],s=!1,a=!1;for(let h of e){let g=this.hass.states[h];if(!g)continue;a=!0;let u=g.attributes["Emploi du temps"];if(!(!u||!Array.isArray(u))){if(u.length>0&&u[0]?.stored_in_store){let _=u[0].store_key;this._storedData&&this._storedData[_]?u=this._storedData[_]:(s=!0,this._fetchingKeys||(this._fetchingKeys={}),this._fetchingKeys[_]||(this._fetchingKeys[_]=!0,this.hass.callWS({type:"ecole_directe/get_stored_data",key:_}).then($=>{this._storedData||(this._storedData={}),this._storedData[_]=$.data||[],this.requestUpdate()}).catch($=>{console.error("Error fetching stored data for key",_,$)})))}Array.isArray(u)&&!u[0]?.stored_in_store&&i.push(...u)}}if(s)return y`<div class="ed-card-no-data">
        Chargement de l'emploi du temps...
      </div>`;if(!a)return y`<div class="ed-card-no-data">
        Veuillez choisir une autre entité
      </div>`;if(i.length===0)return y` <ha-card
        id="${this.config.entity}-card"
        class="${this.config.enable_slider?"ed-timetable-card-slider":""}"
      >
        ${this.config.display_header?this.getCardHeader():""}
        <div class="ed-card-no-data">${this.no_data_message}</div>
      </ha-card>`;let o=[],n=new Set;for(let h of i){if(!h||!h.start_at)continue;let g=`${h.start_at}_${h.end_at}_${h.lesson||""}_${h.groupe_id||""}`;n.has(g)||(n.add(g),o.push(h))}o.sort((h,g)=>{let u=new Date(h.start_at).getTime(),_=new Date(g.start_at).getTime();return u-_});let l=this.getEndedLessonsMode(),p=l==="hide",c=l==="dim",d=o;if(p){let h=Date.now();d=o.filter(g=>Date.parse(g.end_at)>h)}if(d.length===0)return y` <ha-card
        id="${this.config.entity}-card"
        class="${this.config.enable_slider?"ed-timetable-card-slider":""}"
      >
        ${this.config.display_header?this.getCardHeader():""}
        <div class="ed-card-no-data">${this.no_data_message}</div>
      </ha-card>`;let f=[],b=[];for(let h=0;h<d.length;h++){let g=d[h];if(g.isAnnule&&h<d.length-1){let C=d[h+1];if(g.start_at===C.start_at&&!C.isAnnule)continue}b.push(g);let u=this.getFormattedDate(g),_=h+1<d.length?d[h+1]:null,$=_?this.getFormattedDate(_):null;(!_||u!==$)&&b.length>0&&(f.push(b),b=[])}let k=0;if(this.config.enable_slider){let h=new Date,g=-1;for(let u=0;u<f.length;u++){let _=f[u],$=_[_.length-1],C=new Date($.end_at);if(Qe(C,h)){g=u,this.config.switch_to_next_day&&C<h?k=Math.min(u+1,f.length-1):k=u;break}}if(g===-1&&this.config.switch_to_next_day)for(let u=0;u<f.length;u++){let _=f[u],$=_[_.length-1];if(new Date($.end_at)>=h){k=u;break}}}let be=[];for(let h=0;h<f.length;h++){let g=f[h];this.lunchBreakRendered=!1;let u=null,_=null;for(let A of g)A.isAnnule||(u===null&&(u=A.start_at),_=A.end_at);u===null&&g.length>0&&(u=g[0].start_at,_=g[g.length-1].end_at);let $=[];for(let A=0;A<g.length;A++){let G=g[A];if($.push(this.getTimetableRow(G)),this.config.display_free_time_slots&&A+1<g.length){let Xe=new Date(G.end_at),$e=g[A+1],we=new Date($e.start_at);if(G.is_morning===$e.is_morning&&Math.floor((we-Xe)/1e3/60)>30){let xe=we<new Date;p&&xe||$.push(this.getBreakRow("Pas de cours",c&&xe))}}}let C=h===f.length-1;be.push(y`
        <div
          class="${this.config.enable_slider?"slider-enabled":""} ed-timetable-day-wrapper ${h===k?"active":""}"
        >
          ${this.getDayHeader(g[0],u,_,h,C)}
          <table>
            ${$}
          </table>
        </div>
      `)}return y` <ha-card
      id="${this.config.entity}-card"
      class="${this.config.enable_slider?"ed-timetable-card-slider":""}"
    >
      ${this.config.display_header?this.getCardHeader():""}
      ${be}
    </ha-card>`}setConfig(e){if(!e.entity&&(!e.entities||e.entities.length===0))throw new Error("Vous devez d\xE9finir une entit\xE9");let i={entity:null,entities:null,display_next_week:!1,display_week_after_next:!1,ended_lessons:"dim",display_header:!0,display_classroom:!0,display_teacher:!0,display_day_hours:!0,display_lunch_break:!0,enable_slider:!1,switch_to_next_day:!1,display_free_time_slots:!0};this.config={...i,...e},!this.config.entity&&Array.isArray(this.config.entities)&&this.config.entities.length>0&&(this.config.entity=this.config.entities[0]),this.header_title="Emploi du temps de ",this.no_data_message="Pas d'emploi du temps \xE0 afficher"}static get styles(){return Je`
      ${super.styles}
      .ed-timetable-card-slider .ed-timetable-day-wrapper {
        display: none;
      }
      .ed-timetable-card-slider .ed-timetable-day-wrapper.active {
        display: block;
      }
      .ed-timetable-card-slider .ed-timetable-header-date {
        display: inline-block;
        text-align: center;
        width: 120px;
      }
      .ed-timetable-header-arrow-left,
      .ed-timetable-header-arrow-right {
        cursor: pointer;
      }
      .ed-timetable-header-arrow-left.disabled,
      .ed-timetable-header-arrow-right.disabled {
        opacity: 0.3;
        pointer-events: none;
      }
      span.ed-timetable-header-hours {
        float: right;
      }
      table {
        clear: both;
        font-size: 0.9em;
        font-family: Roboto;
        width: 100%;
        outline: 0px solid #393c3d;
        border-collapse: collapse;
      }
      tr:nth-child(odd) {
        background-color: rgba(0, 0, 0, 0.1);
      }
      td {
        vertical-align: middle;
        padding: 5px 10px 5px 10px;
        text-align: left;
      }
      tr td:first-child {
        width: 13%;
        text-align: right;
      }
      span.lesson-name {
        font-weight: bold;
        display: block;
      }
      tr td:nth-child(2) {
        width: 4px;
        padding: 5px 0;
      }
      tr td:nth-child(2) > span {
        display: inline-block;
        width: 4px;
        height: 3rem;
        border-radius: 4px;
        background-color: grey;
        margin-top: 4px;
      }
      span.lesson-status {
        color: white;
        background-color: rgb(75, 197, 253);
        padding: 4px;
        border-radius: 4px;
      }
      .lesson-canceled span.lesson-name {
        text-decoration: line-through;
      }
      .lesson-canceled span.lesson-status {
        background-color: rgb(250, 50, 75);
      }
      .lesson-modified span.lesson-name {
        font-style: italic;
      }
      .lesson-modified-dot {
        display: inline-block;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background-color: orange;
        margin-left: 6px;
        vertical-align: middle;
      }
      .lesson-replaced {
        font-size: 0.85em;
        font-style: italic;
        opacity: 0.7;
      }
      .lesson-ended {
        opacity: 0.3;
      }
      div:not(.slider-enabled).ed-timetable-day-wrapper
        + div:not(.slider-enabled).ed-timetable-day-wrapper {
        border-top: 1px solid white;
      }
    `}static getStubConfig(){return{display_header:!0,display_lunch_break:!0,display_classroom:!0,display_teacher:!0,display_day_hours:!0,ended_lessons:"dim",enable_slider:!1,display_free_time_slots:!0,switch_to_next_day:!1,display_next_week:!1,display_week_after_next:!1}}static getConfigElement(){return document.createElement("ecole_directe-emploi_temps-card-editor")}};customElements.define("ecole_directe-emploi_temps-card",J);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-emploi_temps-card",name:"Carte de l'emploi du temps pour Ecole Directe",description:"Affiche l'emploi du temps pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/hass-ecoledirecte/blob/main/docs/user/cartes.md#carte-emploi-du-temps-ecole_directe-emploi_temps-card"});var q=globalThis,ke=r=>r,V=q.trustedTypes,Ae=V?V.createPolicy("lit-html",{createHTML:r=>r}):void 0,Re="$lit$",S=`lit$${Math.random().toFixed(9).slice(2)}$`,Oe="?"+S,et=`<${Oe}>`,O=document,W=()=>O.createComment(""),B=r=>r===null||typeof r!="object"&&typeof r!="function",ne=Array.isArray,tt=r=>ne(r)||typeof r?.[Symbol.iterator]=="function",Q=`[ 	
\f\r]`,N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,De=/-->/g,Ce=/>/g,L=RegExp(`>|${Q}(?:([^\\s"'>=/]+)(${Q}*=${Q}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Se=/'/g,Fe=/"/g,Te=/^(?:script|style|textarea|title)$/i,oe=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),$t=oe(1),wt=oe(2),xt=oe(3),T=Symbol.for("lit-noChange"),v=Symbol.for("lit-nothing"),Le=new WeakMap,R=O.createTreeWalker(O,129);function He(r,t){if(!ne(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ae!==void 0?Ae.createHTML(t):t}var it=(r,t)=>{let e=r.length-1,i=[],s,a=t===2?"<svg>":t===3?"<math>":"",o=N;for(let n=0;n<e;n++){let l=r[n],p,c,d=-1,f=0;for(;f<l.length&&(o.lastIndex=f,c=o.exec(l),c!==null);)f=o.lastIndex,o===N?c[1]==="!--"?o=De:c[1]!==void 0?o=Ce:c[2]!==void 0?(Te.test(c[2])&&(s=RegExp("</"+c[2],"g")),o=L):c[3]!==void 0&&(o=L):o===L?c[0]===">"?(o=s??N,d=-1):c[1]===void 0?d=-2:(d=o.lastIndex-c[2].length,p=c[1],o=c[3]===void 0?L:c[3]==='"'?Fe:Se):o===Fe||o===Se?o=L:o===De||o===Ce?o=N:(o=L,s=void 0);let b=o===L&&r[n+1].startsWith("/>")?" ":"";a+=o===N?l+et:d>=0?(i.push(p),l.slice(0,d)+Re+l.slice(d)+S+b):l+S+(d===-2?n:b)}return[He(r,a+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},U=class r{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let a=0,o=0,n=t.length-1,l=this.parts,[p,c]=it(t,e);if(this.el=r.createElement(p,i),R.currentNode=this.el.content,e===2||e===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=R.nextNode())!==null&&l.length<n;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(Re)){let f=c[o++],b=s.getAttribute(d).split(S),k=/([.?@])?(.*)/.exec(f);l.push({type:1,index:a,name:k[2],strings:b,ctor:k[1]==="."?te:k[1]==="?"?ie:k[1]==="@"?se:j}),s.removeAttribute(d)}else d.startsWith(S)&&(l.push({type:6,index:a}),s.removeAttribute(d));if(Te.test(s.tagName)){let d=s.textContent.split(S),f=d.length-1;if(f>0){s.textContent=V?V.emptyScript:"";for(let b=0;b<f;b++)s.append(d[b],W()),R.nextNode(),l.push({type:2,index:++a});s.append(d[f],W())}}}else if(s.nodeType===8)if(s.data===Oe)l.push({type:2,index:a});else{let d=-1;for(;(d=s.data.indexOf(S,d+1))!==-1;)l.push({type:7,index:a}),d+=S.length-1}a++}}static createElement(t,e){let i=O.createElement("template");return i.innerHTML=t,i}};function M(r,t,e=r,i){if(t===T)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,a=B(t)?void 0:t._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),a===void 0?s=void 0:(s=new a(r),s._$AT(r,e,i)),i!==void 0?(e._$Co??(e._$Co=[]))[i]=s:e._$Cl=s),s!==void 0&&(t=M(r,s._$AS(r,t.values),s,i)),t}var ee=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??O).importNode(e,!0);R.currentNode=s;let a=R.nextNode(),o=0,n=0,l=i[0];for(;l!==void 0;){if(o===l.index){let p;l.type===2?p=new K(a,a.nextSibling,this,t):l.type===1?p=new l.ctor(a,l.name,l.strings,this,t):l.type===6&&(p=new ae(a,this,t)),this._$AV.push(p),l=i[++n]}o!==l?.index&&(a=R.nextNode(),o++)}return R.currentNode=O,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},K=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=v,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=M(this,t,e),B(t)?t===v||t==null||t===""?(this._$AH!==v&&this._$AR(),this._$AH=v):t!==this._$AH&&t!==T&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):tt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==v&&B(this._$AH)?this._$AA.nextSibling.data=t:this.T(O.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=U.createElement(He(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let a=new ee(s,this),o=a.u(this.options);a.p(e),this.T(o),this._$AH=a}}_$AC(t){let e=Le.get(t.strings);return e===void 0&&Le.set(t.strings,e=new U(t)),e}k(t){ne(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let a of t)s===e.length?e.push(i=new r(this.O(W()),this.O(W()),this,this.options)):i=e[s],i._$AI(a),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=ke(t).nextSibling;ke(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},j=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,a){this.type=1,this._$AH=v,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=a,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=v}_$AI(t,e=this,i,s){let a=this.strings,o=!1;if(a===void 0)t=M(this,t,e,0),o=!B(t)||t!==this._$AH&&t!==T,o&&(this._$AH=t);else{let n=t,l,p;for(t=a[0],l=0;l<a.length-1;l++)p=M(this,n[i+l],e,l),p===T&&(p=this._$AH[l]),o||(o=!B(p)||p!==this._$AH[l]),p===v?t=v:t!==v&&(t+=(p??"")+a[l+1]),this._$AH[l]=p}o&&!s&&this.j(t)}j(t){t===v?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},te=class extends j{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===v?void 0:t}},ie=class extends j{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==v)}},se=class extends j{constructor(t,e,i,s,a){super(t,e,i,s,a),this.type=5}_$AI(t,e=this){if((t=M(this,t,e,0)??v)===T)return;let i=this._$AH,s=t===v&&i!==v||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,a=t!==v&&(i===v||s);s&&this.element.removeEventListener(this.name,this,i),a&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},ae=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){M(this,t)}};var st=q.litHtmlPolyfillSupport;st?.(U,K),(q.litHtmlVersions??(q.litHtmlVersions=[])).push("3.3.2");var Me={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},je=r=>(...t)=>({_$litDirective$:r,values:t}),Y=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var z=class extends Y{constructor(t){if(super(t),this.it=v,t.type!==Me.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===v||t==null)return this._t=void 0,this.it=t;if(t===T)return t;if(typeof t!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;let e=[t];return e.raw=e,this._t={_$litType$:this.constructor.resultType,strings:e,values:[]}}};z.directiveName="unsafeHTML",z.resultType=1;var Pe=je(z);var Ne=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),m=Ne.prototype.html,at=Ne.prototype.css;Date.prototype.getWeekNumber=function(){var r=new Date(+this);return r.setHours(0,0,0,0),r.setDate(r.getDate()+4-(r.getDay()||7)),Math.ceil(((r-new Date(r.getFullYear(),0,1))/864e5+1)/7)};var nt=["mp3","m4a","aac","wav","ogg","oga","opus","flac"],ot=["mp4","webm","mov","m4v"],re=class extends w{constructor(){super(...arguments);this.lunchBreakRendered=!1}initCard(){}getFormattedDate(e){return new Date(e).toLocaleDateString("fr-FR",{weekday:"long",day:"2-digit",month:"2-digit"}).replace(/^(.)/,i=>i.toUpperCase())}getDayHeader(e,i){return m`<div class="ed-devoir-header">
      ${this.config.enable_slider?m`<span
            class="ed-devoir-header-arrow-left ${i===0?"disabled":""}"
            @click=${s=>this.changeDay("previous",s)}
            >←</span
          >`:""}
      <span class="ed-devoir-header-date"
        >${this.getFormattedDate(e.date)}</span
      >
      ${this.config.enable_slider?m`<span
            class="ed-devoir-header-arrow-right"
            @click=${s=>this.changeDay("next",s)}
            >→</span
          >`:""}
    </div>`}changeDay(e,i){if(i.preventDefault(),i.target.classList.contains("disabled"))return;let s=i.target.parentElement.parentElement,a=s.previousElementSibling&&s.previousElementSibling.classList.contains("ed-devoir-day-wrapper"),o=s.nextElementSibling&&s.nextElementSibling.classList.contains("ed-devoir-day-wrapper"),n=null;e==="previous"&&a?n=s.previousElementSibling:e==="next"&&o&&(n=s.nextElementSibling),n&&(s.classList.remove("active"),n.classList.add("active"),a=n.previousElementSibling&&n.previousElementSibling.classList.contains("ed-devoir-day-wrapper"),o=n.nextElementSibling&&n.nextElementSibling.classList.contains("ed-devoir-day-wrapper"),a||n.querySelector(".ed-devoir-header-arrow-left").classList.add("disabled"),o||n.querySelector(".ed-devoir-header-arrow-right").classList.add("disabled"))}getMediaKind(e){let i=String(e||"").split(".").pop().toLowerCase();return nt.includes(i)?"audio":ot.includes(i)?"video":"file"}async getDocumentUrl(e,i){let s=await this.hass.callWS({type:"auth/sign_path",path:`/api/ecole_directe/document/${encodeURIComponent(e.id)}${i?"?download=1":""}`,expires:3600});return this.hass.hassUrl(s.path)}setDocumentState(e,i){this._documentStates={...this._documentStates||{},[e.id]:i},this.requestUpdate()}async downloadDocument(e,i){i.preventDefault(),i.stopPropagation(),this.setDocumentState(e,"loading");try{let s=window.document.createElement("a");s.href=await this.getDocumentUrl(e,!0),s.download=e.libelle||"",s.rel="noopener",window.document.body.appendChild(s),s.click(),s.remove(),this.setDocumentState(e,null)}catch(s){console.error("Error downloading document",e.id,s),this.setDocumentState(e,"error")}}async playDocument(e,i,s){s.preventDefault(),s.stopPropagation();let a=this._player&&this._player.id===e.id;if(this.closePlayer(),!a){this.setDocumentState(e,"loading");try{let o=await this.getDocumentUrl(e,!1);this._player={id:e.id,kind:i,url:o},this.setDocumentState(e,null)}catch(o){console.error("Error opening document",e.id,o),this.setDocumentState(e,"error")}}}closePlayer(e=null){e&&(e.preventDefault(),e.stopPropagation());let i=this.shadowRoot?.querySelector(".devoir-document-player audio, .devoir-document-player video");i&&(i.pause(),i.removeAttribute("src"),i.load()),this._player&&(this._player=null,this.requestUpdate())}disconnectedCallback(){this.closePlayer(),super.disconnectedCallback()}getDocumentRow(e){let i=this.getMediaKind(e.libelle),s=this._documentStates?.[e.id],a=this._player&&this._player.id===e.id?this._player:null;return m`
      <div class="devoir-document">
        <span
          class="devoir-document-link"
          title="${i==="file"?"T\xE9l\xE9charger":"Lire"}"
          @click=${n=>i==="file"?this.downloadDocument(e,n):this.playDocument(e,i,n)}
        >
          <ha-icon icon="${i==="audio"?"mdi:file-music-outline":i==="video"?"mdi:file-video-outline":"mdi:file-document-outline"}"></ha-icon>
          <span>${e.libelle}</span>
        </span>
        ${i!=="file"?m`<ha-icon
              class="devoir-document-action"
              icon="mdi:download"
              title="Télécharger"
              @click=${n=>this.downloadDocument(e,n)}
            ></ha-icon>`:m``}
        ${s==="loading"?m`<span class="devoir-document-status">Chargement…</span>`:s==="error"?m`<span class="devoir-document-status error">Erreur</span>`:m``}
      </div>
      ${a?m`<div class="devoir-document-player">
            ${a.kind==="audio"?m`<audio controls autoplay src="${a.url}"></audio>`:m`<video
                  controls
                  autoplay
                  playsinline
                  src="${a.url}"
                ></video>`}
            <ha-icon
              class="devoir-document-action"
              icon="mdi:close"
              title="Fermer"
              @click=${n=>this.closePlayer(n)}
            ></ha-icon>
          </div>`:m``}
    `}isEffectuePending(e){return this._pendingEffectue?.has(e.devoir_id)??!1}setEffectuePending(e,i){let s=new Set(this._pendingEffectue||[]);i?s.add(e.devoir_id):s.delete(e.devoir_id),this._pendingEffectue=s,this.requestUpdate()}async toggleDevoirEffectue(e,i){if(i.preventDefault(),i.stopPropagation(),e.eleve_id==null||e.devoir_id==null){console.error("ecole_directe-devoirs-card: missing eleve_id/devoir_id on devoir",e);return}if(!this.isEffectuePending(e)){this.setEffectuePending(e,!0);try{await this.hass.callService("ecole_directe","devoir_effectue",{eleve_id:e.eleve_id,devoir_id:e.devoir_id,effectue:!e.effectue})}catch(s){console.error("Error calling devoir_effectue",e.devoir_id,s)}finally{this.setEffectuePending(e,!1)}}}getdevoirRow(e,i){if(!e)return m``;let s=e.description||e.short_description||"",a=(typeof s=="string"?s:String(s)).trim().replace(/\n/g,"<br />"),o=e.effectue,n=this.isEffectuePending(e);return m`
      <tr class="${o?"devoir-done":""}">
        <td class="devoir-detail">
          <label for="devoir-${i}">
            <span class="devoir-subject">${e.matiere||""}</span>
            ${e.interrogation?m`<span class="devoir-controle">(Contrôle)</span>`:m``}
          </label>
          <input type="checkbox" id="devoir-${i}" />
          <span class="devoir-description">${Pe(a)}</span>
          ${Array.isArray(e.documents)&&e.documents.length>0?m`
                <div class="devoir-documents">
                  <ha-icon icon="mdi:file-document-multiple-outline"></ha-icon>
                  <span>
                    ${e.documents.length} document${e.documents.length>1?"s":""}
                  </span>
                </div>

                <div class="devoir-document-list">
                  ${e.documents.map(l=>this.getDocumentRow(l))}
                </div>
              `:m``}
        </td>
        <td class="devoir-status">
          <span
            class="devoir-status-toggle ${n?"pending":""}"
            role="button"
            tabindex="0"
            title="${n?"Mise \xE0 jour\u2026":o?"Marquer comme non fait":"Marquer comme fait"}"
            @click=${l=>this.toggleDevoirEffectue(e,l)}
            >${n?m`<ha-icon class="spin" icon="mdi:loading"></ha-icon>`:o?m`<ha-icon icon="mdi:check"></ha-icon>`:m`<ha-icon icon="mdi:account-clock"></ha-icon>`}</span
          >
        </td>
      </tr>
    `}getDayRow(e,i,s){return m`
      <div
        class="${this.config.enable_slider?"slider-enabled":""} ed-devoir-day-wrapper ${s===0?"active":""}"
      >
        ${this.getDayHeader(e,s)}
        <table class="${this.config.reduce_done_devoir?"reduce-done":""}">
          ${i}
        </table>
      </div>
    `}render(){if(!this.config||!this.hass)return m`<div class="ed-card-no-data">
        Veuillez configurer la carte
      </div>`;let e=this.hass.states[this.config.entity];if(e){let i=e.attributes.Devoirs;if(i){if(i.length>0&&i[0].stored_in_store){let n=i[0].store_key;if(this._storedData&&this._storedData[n])i=this._storedData[n];else return this._fetchingKeys||(this._fetchingKeys={}),this._fetchingKeys[n]||(this._fetchingKeys[n]=!0,this.hass.callWS({type:"ecole_directe/get_stored_data",key:n}).then(l=>{this._storedData||(this._storedData={}),this._storedData[n]=l.data||[],this.requestUpdate()}).catch(l=>{console.error("Error fetching stored data for key",n,l)})),m`<div class="ed-card-no-data">Chargement des devoirs...</div>`}let s=[],a=[],o=0;if(i&&i.length>0){if(i[0].Erreur)return m`<div class="ed-card-no-data">${i[0].Erreur}</div>`;let n=this.getFormattedDate(i[0].date);for(let l=0;l<i.length;l++){let p=i[l],c=this.getFormattedDate(p.date);p.effectue===!0&&this.config.display_done_devoir===!1||(n!==c&&(a.length>0&&(s.push(this.getDayRow(i[l-1],a,o)),a=[]),n=c,o++),a.push(this.getdevoirRow(p,l)))}a.length>0&&s.push(this.getDayRow(i[i.length-1],a,o))}return s.length===0&&s.push(this.noDataMessage()),m` <ha-card
          id="${this.config.entity}-card"
          class="${this.config.enable_slider?"ed-devoir-card-slider":""}"
        >
          ${this.config.display_header?this.getCardHeader():""}
          ${s}
        </ha-card>`}}return m`<div class="ed-card-no-data">
      Veuillez choisir une autre entité
    </div>`}setConfig(e){if(!e.entity)throw new Error("Vous devez d\xE9finir une entit\xE9");let i={entity:null,display_header:!0,reduce_done_devoir:!0,display_done_devoir:!0,enable_slider:!1};this.config={...i,...e},this.header_title="Devoirs de ",this.no_data_message="Pas de devoirs \xE0 faire"}static get styles(){return at`
      ${super.styles}
      .ed-devoir-card-slider .ed-devoir-day-wrapper {
        display: none;
      }
      .ed-devoir-card-slider .ed-devoir-day-wrapper.active {
        display: block;
      }
      .ed-devoir-card-slider .ed-devoir-header-date {
        display: inline-block;
        text-align: center;
        width: 120px;
      }
      .ed-devoir-header-arrow-left,
      .ed-devoir-header-arrow-right {
        cursor: pointer;
      }
      .ed-devoir-header-arrow-left.disabled,
      .ed-devoir-header-arrow-right.disabled {
        opacity: 0.3;
        pointer-events: none;
      }
      div:not(.slider-enabled) > .ed-devoir-header {
        border-bottom: 2px solid grey;
      }
      .slider-enabled > .ed-devoir-header {
        padding-top: 0;
        text-align: center;
      }
      table {
        font-size: 0.9em;
        font-family: Roboto;
        width: 100%;
        outline: 0px solid #393c3d;
        border-collapse: collapse;
      }
      td {
        vertical-align: top;
        padding: 5px 10px 5px 10px;
        padding-top: 8px;
        text-align: left;
      }
      td.devoir-detail {
        padding: 0;
        padding-top: 8px;
        padding-bottom: 8px;
      }
      span.devoir-subject {
        display: block;
        font-weight: bold;
      }
      span.devoir-controle {
        display: block;
        font-weight: bold;
        color: red;
      }
      span.devoir-description {
        font-size: 0.9em;
      }
      td.devoir-status {
        width: 5%;
      }
      .devoir-status-toggle {
        cursor: pointer;
      }
      .devoir-status-toggle.pending {
        cursor: progress;
      }
      .devoir-status-toggle ha-icon.spin {
        /* transform ne s'applique pas à un élément inline */
        display: inline-flex;
        animation: devoir-spin 1s linear infinite;
      }
      @keyframes devoir-spin {
        to {
          transform: rotate(360deg);
        }
      }
      .reduce-done .devoir-done label:hover {
        cusor: pointer;
      }
      .reduce-done .devoir-done .devoir-description,
      .reduce-done .devoir-done .devoir-documents,
      .reduce-done .devoir-done .devoir-document-list {
        display: none;
      }
      .reduce-done .devoir-done input:checked + .devoir-description {
        display: block;
      }
      .reduce-done .devoir-done input:checked ~ .devoir-documents {
        display: flex;
      }
      .reduce-done .devoir-done input:checked ~ .devoir-document-list {
        display: block;
      }
      .devoir-detail input {
        display: none;
      }
      .devoir-documents {
        display: flex;
        align-items: center;
        gap: 5px;
        margin-top: 3px;
        padding-top: 0px;
        padding-top: 2px;
        padding-bottom: 2px;
        padding-left: 0px;
        font-size: 0.85em;
        opacity: 0.8;
      }
      .devoir-documents ha-icon {
        --mdc-icon-size: 18px;
      }
      .devoir-document-list {
        margin-top: 5px;
        margin-left: 0px;
        padding-top: 0px;
        padding-left: 4px;
      }
      .devoir-document {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        margin: 0px;
        padding: 0px;
        padding-left: 4px;
        font-size: 0.82em;
        opacity: 0.85;
      }
      .devoir-document ha-icon {
        flex-shrink: 0;
        --mdc-icon-size: 16px;
      }
      .devoir-document-link {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        cursor: pointer;
      }
      .devoir-document-link:hover span {
        text-decoration: underline;
      }
      .devoir-document-action {
        cursor: pointer;
      }
      .devoir-document-status {
        font-style: italic;
        opacity: 0.8;
      }
      .devoir-document-status.error {
        color: var(--error-color, red);
      }
      .devoir-document-player {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 0 4px 4px;
      }
      .devoir-document-player audio,
      .devoir-document-player video {
        flex: 1;
        min-width: 0;
        max-width: 100%;
      }
      .devoir-document-player ha-icon {
        --mdc-icon-size: 18px;
      }
    `}static getStubConfig(){return{display_header:!0,reduce_done_devoir:!0,display_done_devoir:!0,enable_slider:!1}}static getConfigElement(){return document.createElement("ecole_directe-devoirs-card-editor")}};customElements.define("ecole_directe-devoirs-card",re);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-devoirs-card",name:"Carte des devoirs pour Ecole Directe",description:"Affiche les devoirs pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#devoirs"});var qe=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),E=qe.prototype.html,rt=qe.prototype.css,le=class extends w{initCard(){this.items_attribute_key="notes",this.header_title="Notes de ",this.no_data_message="Aucune note disponible"}getFormattedDate(t){return new Date(t).toLocaleDateString("fr-FR",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(/^(.)/,e=>e.toUpperCase())}getGradeRow(t){let e=parseFloat(t.note.replace(",",".")),i=[];if(this.config.compare_with_ratio!==null){let a=parseFloat(this.config.compare_with_ratio),o=e/parseFloat(t.sur.replace(",","."));i.push(o>=a?"above-ratio":"below-ratio")}else if(this.config.compare_with_class_average&&t.moyenne_classe){let a=parseFloat(t.moyenne_classe.replace(",","."));i.push(e>=a?"above-average":"below-average")}let s=t.note_sur;if(this.config.grade_format==="short"&&(s=t.note),this.config.display_new_grade_notice&&t.date_saisie){let a=new Date(t.date_saisie),o=new Date;a.getFullYear()===o.getFullYear()&&a.getMonth()===o.getMonth()&&a.getDate()===o.getDate()&&i.push("new-grade")}return E`
      <tr class="${i.join(" ")}">
        <td class="grade-color"><span></span></td>
        <td class="grade-description">
          <span class="grade-subject">${t.matiere}</span>
          ${this.config.display_comment?E`<span class="grade-comment">${t.commentaire}</span>`:""}
          ${this.config.display_date?E`<span class="grade-date"
                >${this.getFormattedDate(t.date)}</span
              >`:""}
          ${this.config.display_coefficient&&t.coefficient?E`<span class="grade-coefficient"
                >Coef. ${t.coefficient}</span
              >`:""}
        </td>
        <td class="grade-detail">
          ${t.non_significatif?E`<span class="grade-value non-significatif">${s}</span>`:E`<span class="grade-value">${s}</span>`}
          ${this.config.display_class_average&&t.moyenne_classe?E`<span class="grade-class-average"
                >Moy. ${t.moyenne_classe}</span
              >`:""}
          ${this.config.display_class_min&&t.min?E`<span class="grade-class-min">Min. ${t.min}</span>`:""}
          ${this.config.display_class_max&&t.max?E`<span class="grade-class-max">Max. ${t.max}</span>`:""}
        </td>
      </tr>
    `}getCardContent(){if(this.hass.states[this.config.entity]){let e=this.getItems(),i=this.config.max_grades??e.length,s=[],a=[];for(let o=0;o<i&&!(o>=e.length);o++){let n=e[o];s.push(this.getGradeRow(n))}return s.length>0?a.push(E`<table>
            ${s}
          </table>`):a.push(this.noDataMessage()),a}}getDefaultConfig(){return{grade_format:"full",display_header:!0,display_date:!0,display_comment:!0,display_class_average:!0,compare_with_class_average:!0,compare_with_ratio:null,display_coefficient:!0,display_class_min:!0,display_class_max:!0,display_new_grade_notice:!0,max_grades:null}}static get styles(){return rt`
      ${super.styles}
      table {
        font-size: 0.9em;
        font-family: Roboto;
        width: 100%;
        outline: 0px solid #393c3d;
        border-collapse: collapse;
      }
      td {
        vertical-align: top;
        padding: 5px 10px 5px 10px;
        padding-top: 8px;
        text-align: left;
      }
      td.grade-color {
        width: 4px;
        padding-top: 11px;
      }
      td.grade-color > span {
        display: inline-block;
        width: 4px;
        height: 1rem;
        border-radius: 4px;
        background-color: grey;
      }
      .above-average .grade-color > span,
      .above-ratio .grade-color > span {
        background-color: green;
      }
      .below-average .grade-color > span,
      .below-ratio .grade-color > span {
        background-color: orange;
      }
      .grade-description {
        padding-left: 0;
      }
      .grade-subject {
        display: inline-block;
        font-weight: bold;
        position: relative;
      }
      .new-grade .grade-subject:after {
        content: " ";
        display: block;
        width: 6px;
        height: 6px;
        border-radius: 6px;
        background-color: orange;
        position: absolute;
        top: 6px;
        right: -14px;
      }
      .grade-comment {
        display: block;
      }
      .grade-date,
      .grade-coefficient {
        font-size: 0.9em;
        color: gray;
      }
      .grade-date + .grade-coefficient:before {
        content: " - ";
      }
      .grade-detail {
        text-align: right;
        width: 40%;
      }
      .grade-value {
        font-weight: bold;
      }
      .grade-value,
      .grade-class-average {
        display: block;
      }
      .non-significatif {
        font-style: italic;
      }
      .grade-class-average,
      .grade-class-min,
      .grade-class-max {
        font-size: 0.9em;
        color: gray;
      }
      .grade-class-min + .grade-class-max:before {
        content: " - ";
      }
    `}static getStubConfig(){return{grade_format:"full",display_header:!0,display_date:!0,display_comment:!0,display_class_average:!0,compare_with_class_average:!0,compare_with_ratio:null,display_coefficient:!0,display_class_min:!0,display_class_max:!0,display_new_grade_notice:!0,max_grades:null}}static getConfigElement(){return document.createElement("ecole_directe-notes-card-editor")}};customElements.define("ecole_directe-notes-card",le);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-notes-card",name:"Carte des notes pour Ecole Directe",description:"Affiche les notes pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#notes"});var Be=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),F=Be.prototype.html,lt=Be.prototype.css,de=class extends w{initCard(){this.items_attribute_key="Disciplines",this.header_title="Moyennes de ",this.no_data_message="Aucune moyenne"}getOverallAverageRow(){let t=`${this.config.entity}`;if(!this.hass.states[t])return F``;let e=this.hass.states[t].state;if(!e)return F``;let i=parseFloat(e.replace(",",".")),s=[];if(this.config.compare_with_ratio!==null){let a=parseFloat(this.config.compare_with_ratio);s.push(i>=a?"above-ratio":"below-ratio")}return F`
      <tr class="${s.join(" ")} overall-average">
        <td class="average-color"><span></span></td>
        <td class="average-description">
          <span class="average-subject">Moyenne générale</span>
        </td>
        <td class="average-detail">
          <span class="average-value"
            ><span>${e.replace(".",",")}</span></span
          >
        </td>
      </tr>
    `}getAverageRow(t){let e=parseFloat(t.moyenne.replace(",",".")),i=[];if(this.config.compare_with_ratio!==null){let s=parseFloat(this.config.compare_with_ratio);i.push(e>=s?"above-ratio":"below-ratio")}else if(this.config.compare_with_class_average&&t.moyenneClasse){let s=parseFloat(t.moyenneClasse.replace(",","."));i.push(e>=s?"above-average":"below-average")}return F`
      <tr class="${i.join(" ")}">
        <td class="average-color">
          <span style="background-color:Grey"></span>
        </td>
        <td class="average-description">
          <span class="average-subject">${t.nom}</span>
        </td>
        <td class="average-detail">
          <span class="average-value">${t.moyenne}</span>
          ${this.config.display_class_average&&t.moyenneClasse?F`<span class="average-class-average"
                >Classe ${t.moyenneClasse}</span
              >`:""}
          ${this.config.display_class_min&&t.moyenneMin?F`<span class="average-class-min"
                >Min. ${t.moyenneMin}</span
              >`:""}
          ${this.config.display_class_max&&t.moyenneMax?F`<span class="average-class-max"
                >Max. ${t.moyenneMax}</span
              >`:""}
        </td>
      </tr>
    `}getCardContent(){if(this.hass.states[this.config.entity]){let e=this.getItems(),i=[],s=[];this.config.display_overall_average&&s.push(this.getOverallAverageRow());for(let a=0;a<e.length;a++){let o=e[a];s.push(this.getAverageRow(o))}return s.length>0?i.push(F`<table>
            ${s}
          </table>`):i.push(this.noDataMessage()),i}return[]}getDefaultConfig(){return{display_header:!0,display_class_average:!0,compare_with_class_average:!0,compare_with_ratio:null,display_class_min:!0,display_class_max:!0,display_overall_average:!0}}static get styles(){return lt`
      ${super.styles}
      table {
        font-size: 0.9em;
        font-family: Roboto;
        width: 100%;
        outline: 0px solid #393c3d;
        border-collapse: collapse;
      }
      td {
        vertical-align: top;
        padding: 5px 10px 5px 10px;
        padding-top: 8px;
        text-align: left;
      }
      tr.overall-average {
        border-bottom: 1px solid #393c3d;
      }
      tr.overall-average td {
        text-transform: uppercase;
        padding-bottom: 10px;
      }
      tr.overall-average .average-value span {
        padding: 5px;
        border-radius: 5px;
        border: 1px solid var(--primary-text-color);
      }
      tr.overall-average tr td {
        padding-top: 10px;
      }
      td.average-comparison-color,
      td.average-color {
        width: 4px;
        padding-top: 11px;
      }
      td.average-comparison-color > span,
      td.average-color > span {
        display: inline-block;
        width: 4px;
        height: 1rem;
        border-radius: 4px;
        background-color: grey;
      }

      .above-average .average-detail,
      .above-ratio .average-detail,
      .below-average .average-detail,
      .below-ratio .average-detail {
        position: relative;
      }
      .above-average span.average-value,
      .above-ratio span.average-value,
      .below-average span.average-value,
      .below-ratio span.average-value {
        padding-right: 16px;
      }
      .above-average span.average-value:before,
      .above-ratio span.average-value:before,
      .below-average span.average-value:before,
      .below-ratio span.average-value:before {
        content: " ";
        display: block;
        width: 10px;
        height: 10px;
        border-radius: 5px;
        position: absolute;
        right: 10px;
        top: 13px;
      }
      .above-average span.average-value:before,
      .above-ratio span.average-value:before {
        background-color: green;
      }
      .below-average span.average-value:before,
      .below-ratio span.average-value:before {
        background-color: orange;
      }
      .average-description {
        padding-left: 0;
      }
      .average-subject {
        display: inline-block;
        font-weight: bold;
        position: relative;
      }
      .average-detail {
        text-align: right;
      }
      .average-value {
        font-weight: bold;
      }
      .average-value,
      .average-class-average {
        display: block;
      }
      .average-class-average,
      .average-class-min,
      .average-class-max {
        font-size: 0.9em;
        color: gray;
      }
      .average-class-min + .average-class-max:before {
        content: " - ";
      }
    `}static getStubConfig(){return{display_header:!0,display_class_average:!0,compare_with_class_average:!0,compare_with_ratio:null,display_class_min:!0,display_class_max:!0}}static getConfigElement(){return document.createElement("ecole_directe-moyennes-card-editor")}};customElements.define("ecole_directe-moyennes-card",de);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-moyennes-card",name:"Carte des moyennes pour Ecole Directe",description:"Affiche les moyennes pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#moyennes"});var Ue=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),D=Ue.prototype.html,dt=Ue.prototype.css,ce=class extends w{initCard(){this.items_attribute_key="Evaluations",this.header_title="Evaluations de ",this.no_data_message="Pas d'\xE9valuation \xE0 afficher"}getFormattedDate(t){return new Date(t).toLocaleDateString("fr-FR",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(/^(.)/,e=>e.toUpperCase())}getAcquisitionRow(t,e){return D`
      <tr class="acquisition-row acquisition-row-${e}">
        <td></td>
        <td colspan="2">
          <div class="acquisition-item">
            <span class="acquisition-description">
              <span class="acquisition-label">${t.competence}</span>${t.descriptif?D`<span class="acquisition-detail">${t.descriptif}</span>`:""}
            </span>
            ${this.getAcquisitionIcon(t)}
          </div>
        </td>
      </tr>
    `}getAcquisitionIcon(t){let e=this.config.mapping_evaluations[t.valeur]||t.valeur,i="";return e==="A+"?i="+":e==="Abs"&&(i="a"),D`
      <div class="acquisition-status">
        <span
          title="${t.level||""}"
          class="acquisition-icon acquisition-icon-${e}"
        >
          ${i}
        </span>
      </div>
    `}toggleEvaluation(t){let e=t.currentTarget,i=e.closest(".evaluation-group");i&&i.classList.toggle("open",e.checked)}getEvaluationRow(t,e){let i=t.elements_programme,s=[],a=[],o="grey";for(let n=0;n<i.length;n++)s.push(this.getAcquisitionIcon(i[n])),a.push(this.getAcquisitionRow(i[n],e));return D`
      <tbody class="evaluation-group">
        <tr class="evaluation-row">
          <td class="evaluation-color">
            <span style="background-color:${o}"></span>
          </td>
          <td class="evaluation-description">
            <label for="evaluation-full-detail-${e}">
              <span class="evaluation-subject">${t.matiere}</span>
            </label>
            <input type="checkbox" id="evaluation-full-detail-${e}" @change="${this.toggleEvaluation}" />
            ${this.config.display_comment?D`<span class="evaluation-comment">${t.devoir}</span>`:""}
            ${this.config.display_date?D`<span class="evaluation-date"
                  >${this.getFormattedDate(t.date)}</span
                >`:""}
          </td>
          <td class="evaluation-detail">${s}</td>
        </tr>
        ${a}
      </tbody>
    `}getLegendHeader(){let e=this.hass.states[this.config.entity]?.attributes?.level_mapping;return e?D`
      <div class="evaluation-legend">
        <span class="legend-item"><span class="acquisition-icon acquisition-icon-4"></span> ${e[4]}</span>
        <span class="legend-item"><span class="acquisition-icon acquisition-icon-3"></span> ${e[3]}</span>
        <span class="legend-item"><span class="acquisition-icon acquisition-icon-2"></span> ${e[2]}</span>
        <span class="legend-item"><span class="acquisition-icon acquisition-icon-1"></span> ${e[1]}</span>
      </div>
    `:D``}getCardContent(){if(this.hass.states[this.config.entity]){let e=this.getItems(),i=this.config.max_evaluations??e.length,s=[],a=[];a.push(this.getLegendHeader());for(let o=0;o<i&&!(o>=e.length);o++){let n=e[o];s.push(this.getEvaluationRow(n,o))}return s.length>0?a.push(D`<table>
            ${s}
          </table>`):a.push(this.noDataMessage()),a}return[]}getDefaultConfig(){return{display_header:!0,display_description:!0,display_teacher:!0,display_date:!0,display_comment:!0,max_evaluations:null,mapping_evaluations:{}}}static get styles(){return dt`
      ${super.styles}
      table {
        font-size: 0.9em;
        font-family: Roboto;
        width: 100%;
        outline: 0px solid #393c3d;
        border-collapse: collapse;
      }
      td {
        vertical-align: top;
        padding: 5px 10px 5px 10px;
        text-align: left;
      }
      td.evaluation-color {
        width: 4px;
        padding-top: 8px;
      }
      td.evaluation-color > span {
        display: inline-block;
        width: 4px;
        height: 4rem;
        border-radius: 4px;
        background-color: grey;
      }
      .above-average .evaluation-color > span,
      .above-ratio .evaluation-color > span {
        background-color: green;
      }
      .below-average .evaluation-color > span,
      .below-ratio .evaluation-color > span {
        background-color: orange;
      }
      .evaluation-subject {
        font-weight: bold;
        display: block;
      }
      .evaluation-description {
        display: block;
        padding-left: 0px;
      }
      .evaluation-teacher {
        display: block;
      }
      .evaluation-date,
      .evaluation-coefficient {
        font-size: 0.9em;
        color: gray;
      }
      .evaluation-comment {
        display: block;
      }
      .evaluation-date + .evaluation-coefficient:before {
        content: " - ";
      }
      .evaluation-detail {
        text-align: right;
      }
      .evaluation-value {
        font-weight: bold;
      }
      .evaluation-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 6px;
        align-items: center;
        padding: 8px 12px;
        margin-bottom: 8px;
        border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        font-size: 0.85em;
        font-weight: normal;
        color: var(--secondary-text-color, gray);
      }
      .evaluation-legend div, .legend-item {
        padding: 0;
        font-weight: normal;
        font-size: inherit;
      }
      .legend-item {
        padding-right: 5px;
        display: inline-flex;
        align-items: center;
        gap: 6px; /* espace propre entre la bulle et le texte */
      }
      .acquisition-status {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 0px 0px 0px;
        white-space: nowrap;
      }
      .acquisition-icon {
        display: inline-block;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        border: solid 0.02em rgba(0, 0, 0, 0.5);
        margin-left: 4px;
        vertical-align: middle;
        color: white;
        content: "+";
        text-align: center;
        line-height: 14px;
      }
      .acquisition-icon-4 {
        background-color: rgb(0, 176, 80);
      }
      .acquisition-icon-3 {
        background-color: rgb(0, 112, 192);
      }
      .acquisition-icon-2 {
        background-color: rgb(255, 192, 0);
      }
      .acquisition-icon-1 {
        background-color: #f80a0a;
      }
      input[type="checkbox"] {
        display: none;
      }
      .evaluation-group.open .evaluation-row .evaluation-detail {
        display: none;
      }
      .evaluation-description label {
        cursor:pointer;
      }
      .acquisition-row {
        display:none;
      }
      .evaluation-group.open .acquisition-row {
        display:table-row;
      }
      input[type="checkbox"] {
        display:none;
      }
      .acquisition-row td {
        padding: 0px 10px 5px 0px;
      }
      .acquisition-item {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        padding: 3px 0;
      }
      .acquisition-description {
        min-width: 0;
        padding-right: 10px;
      }
      .acquisition-label {
        display: block;
        font-weight: 500;
      }
      .acquisition-detail {
        display: block;
        font-size: 0.85em;
        color: gray;
        margin-top: 2px;
      }
      .acquisition-item .acquisition-icon {
        flex-shrink: 0;
        margin-left: 8px;
      }
      .acquisition-row td:nth-child(2) {
        text-align: left;
      }
    `}static getStubConfig(){return{display_header:!0,display_description:!0,display_teacher:!0,display_date:!0,display_comment:!0,max_evaluations:null,mapping_evaluations:{}}}static getConfigElement(){return document.createElement("ecole_directe-evaluations-card-editor")}};customElements.define("ecole_directe-evaluations-card",ce);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-evaluations-card",name:"Carte des \xE9valuations pour Ecole Directe",description:"Affiche les \xE9valuations pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#evaluations"});var ze=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),I=ze.prototype.html,ct=ze.prototype.css,pe=class extends w{getAbsencesRetardsRow(t){let e=I`
      <tr>
        <td class="absence-status">
          <span
            >${t.justifie?I`<ha-icon icon="mdi:check"></ha-icon>`:I`<ha-icon icon="mdi:clock-alert-outline"></ha-icon>`}</span
          >
        </td>
        <td>
          <span
            style="background-color:${t.justifie?"#107c41":"#e73a1f"}"
          ></span>
        </td>
        <td>
          <span class="absence-from">${t.display_date}</span
          ><br /><span class="absence-hours">${t.libelle}</span>
        </td>
        <td>
          <span class="absence-reason">${t.motif}</span>
        </td>
      </tr>
    `;return I`${e}`}initCard(){this.hass.states[this.config.entity].attributes.Absences?(this.items_attribute_key="Absences",this.header_title="Absences de ",this.no_data_message="Aucune absence"):(this.items_attribute_key="Retards",this.header_title="Retards de ",this.no_data_message="Aucun retard")}getCardContent(){if(this.hass.states[this.config.entity]){let e=this.getItems(),i=[],s=[];for(let a=0;a<e.length&&!(this.config.max&&this.config.max<a);a++)s.push(this.getAbsencesRetardsRow(e[a]));return e.length>0?i.push(I`<table>
            ${s}
          </table>`):i.push(this.noDataMessage()),i}}getDefaultConfig(){return{display_header:!0,max:null}}static get styles(){return ct`
      ${super.styles}
      table {
        clear: both;
        font-size: 0.9em;
        font-family: Roboto;
        width: 100%;
        outline: 0px solid #393c3d;
        border-collapse: collapse;
      }
      tr:nth-child(odd) {
        background-color: rgba(0, 0, 0, 0.1);
      }
      td {
        vertical-align: middle;
        padding: 5px 10px 5px 10px;
        text-align: left;
      }
      tr td:first-child {
        width: 10%;
        text-align: right;
      }
      span.absence-reason {
        font-weight: bold;
        display: block;
      }
      tr td:nth-child(2) {
        width: 4px;
        padding: 5px 0;
      }
      tr td:nth-child(2) > span {
        display: inline-block;
        width: 4px;
        height: 3rem;
        border-radius: 4px;
        background-color: grey;
        margin-top: 4px;
      }
      span.absence-from {
        font-weight: bold;
        padding: 4px;
        border-radius: 4px;
      }
      span.absence-hours {
        font-size: 0.9em;
        padding: 4px;
      }
      table + div {
        border-top: 1px solid white;
      }
    `}static getStubConfig(){return{display_header:!0,max:null}}static getConfigElement(){return document.createElement("ecole_directe-absences-retards-card-editor")}};customElements.define("ecole_directe-absences-retards-card",pe);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-absences-retards-card",name:"Carte Absences/Retards pour Ecole Directe",description:"Affiche les absences ou les retards pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#absences"});var ue=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),P=ue.prototype.html,pt=ue.prototype.css,he=class extends ue{static get properties(){return{hass:{},_config:{}}}setConfig(t){this._config=t,this.loadEntityPicker()}_valueChanged(t){let e=Object.assign({},this._config);typeof t.target.checked<"u"?e[t.target.configValue]=t.target.checked:e[t.target.configValue]=t.target.value==""?null:t.target.value,this._config=e;let i=new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0});this.dispatchEvent(i)}buildSelectField(t,e,i,s,a){let o=[];for(let n=0;n<i.length;n++){let l=i[n];o.push(P`<ha-list-item .value="${l.value}"
          >${l.label}</ha-list-item
        >`)}return P`
      <ha-select
        label="${t}"
        .value=${s||a}
        .configValue=${e}
        @change=${this._valueChanged}
        @closed=${n=>n.stopPropagation()}
      >
        ${o}
      </ha-select>
    `}buildSwitchField(t,e,i,s){return typeof i!="boolean"&&(i=s),P`
      <ha-formfield class="switch-wrapper" .label="${t}">
        <ha-switch
          name="${e}"
          .checked=${i}
          .configValue="${e}"
          @change=${this._valueChanged}
        ></ha-switch>
      </ha-formfield>
    `}buildNumberField(t,e,i,s,a){return P`
      <ha-textfield
        type="number"
        step="${a||1}"
        label="${t}"
        .value=${i||s}
        .configValue=${e}
        @change=${this._valueChanged}
      >
      </ha-textfield>
    `}buildTextField(t,e,i,s){return P`
      <ha-textfield
        label="${t}"
        .value=${i||s}
        .configValue=${e}
        @change=${this._valueChanged}
        @keyup=${this._valueChanged}
      >
      </ha-textfield>
    `}buildEntityPickerField(t,e,i,s){let a=new RegExp("ed_(.*)_"+s);return P`
      <ha-entity-picker
        label="${t}"
        .hass=${this.hass}
        .value=${i||""}
        .configValue=${e}
        .includeDomains="sensor"
        .entityFilter="${o=>a.test(o.entity_id)}"
        @value-changed=${this._valueChanged}
        allow-custom-entity
      ></ha-entity-picker>
    `}async loadEntityPicker(){if(window.customElements.get("ha-entity-picker"))return;await(await(await window.loadCardHelpers()).createCardElement({type:"entities",entities:[]})).constructor.getConfigElement()}static get styles(){return pt`
      ha-formfield {
        display: block;
        padding-top: 20px;
        clear: right;
      }
      ha-formfield > ha-switch {
        float: right;
      }
      ha-select,
      ha-textfield {
        clear: right;
        width: 100%;
        padding-top: 15px;
      }
    `}},x=he;var ht=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),Ie=ht.prototype.html,ge=class extends x{render(){if(!this.hass||!this._config)return Ie``;let t=this._config.entity||Array.isArray(this._config.entities)&&this._config.entities[0]||"";return Ie`
      ${this.buildEntityPickerField("Timetable entity","entity",t,"emploi_du_temps_(semaine_en_cours|semaine_suivante|semaine_apres_suivante|aujourd_hui|demain|jour_suivant)")}
      ${this.buildSwitchField("Display next week","display_next_week",this._config.display_next_week,!1)}
      ${this.buildSwitchField("Display week after next","display_week_after_next",this._config.display_week_after_next,!1)}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header,!0)}
      ${this.buildSwitchField("Display classroom","display_classroom",this._config.display_classroom,!0)}
      ${this.buildSwitchField("Display teacher","display_teacher",this._config.display_teacher,!0)}
      ${this.buildSwitchField("Display day hours","display_day_hours",this._config.display_day_hours,!0)}
      ${this.buildSwitchField("Display lunch break","display_lunch_break",this._config.display_lunch_break,!0)}
      ${this.buildSelectField("Ended lessons","ended_lessons",[{value:"none",label:"Normal"},{value:"dim",label:"Dim"},{value:"hide",label:"Cach\xE9"}],this._config.ended_lessons,"dim")}
      ${this.buildSwitchField("Enable slider","enable_slider",this._config.enable_slider,!1)}
      ${this.buildSwitchField("Auto switch to next day (if slider enabled)","switch_to_next_day",this._config.switch_to_next_day,!1)}
      ${this.buildSwitchField("Display free time slots","display_free_time_slots",this._config.display_free_time_slots,!0)}
    `}};customElements.define("ecole_directe-emploi_temps-card-editor",ge);var ut=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),Ve=ut.prototype.html,me=class extends x{render(){return!this.hass||!this._config?Ve``:Ve`
      ${this.buildEntityPickerField("Devoir entity","entity",this._config.entity,"devoirs($|_(semaine_en_cours|semaine_suivante|semaine_apres_suivante|aujourd_hui|demain|jour_suivant))")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header)}
      ${this.buildSwitchField("Reduce done devoir","reduce_done_devoir",this._config.reduce_done_devoir)}
      ${this.buildSwitchField("Display done devoir","display_done_devoir",this._config.display_done_devoir)}
      ${this.buildSwitchField("Enable slider","enable_slider",this._config.enable_slider,!1)}
    `}};customElements.define("ecole_directe-devoirs-card-editor",me);var gt=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),We=gt.prototype.html,fe=class extends x{render(){return!this.hass||!this._config?We``:We`
      ${this.buildEntityPickerField("Notes entity","entity",this._config.entity,"notes")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header)}
      ${this.buildSwitchField("Display date","display_date",this._config.display_date)}
      ${this.buildSwitchField("Display comment","display_comment",this._config.display_comment)}
      ${this.buildSwitchField("Display class average","display_class_average",this._config.display_class_average)}
      ${this.buildSwitchField("Compare with class average","compare_with_class_average",this._config.compare_with_class_average)}
      ${this.buildSelectField("Grade format","grade_format",[{value:"full",label:"Full"},{value:"short",label:"Short"}],this._config.grade_format)}
      ${this.buildSwitchField("Display coefficient","display_coefficient",this._config.display_coefficient)}
      ${this.buildSwitchField("Display class min","display_class_min",this._config.display_class_min)}
      ${this.buildSwitchField("Display class max","display_class_max",this._config.display_class_max)}
      ${this.buildSwitchField("Display new grade notice","display_new_grade_notice",this._config.display_new_grade_notice)}
    `}};customElements.define("ecole_directe-notes-card-editor",fe);var mt=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),Ke=mt.prototype.html,_e=class extends x{render(){return!this.hass||!this._config?Ke``:Ke`
      ${this.buildEntityPickerField("Evaluations entity","entity",this._config.entity,"evaluations")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header)}
      ${this.buildSwitchField("Display description","display_description",this._config.display_description)}
      ${this.buildSwitchField("Display teacher","display_teacher",this._config.display_teacher)}
      ${this.buildSwitchField("Display date","display_date",this._config.display_date)}
      ${this.buildSwitchField("Display comment","display_comment",this._config.display_comment)}
      ${this.buildNumberField("Max evaluations","max_evaluations",this._config.max_evaluations)}
    `}};customElements.define("ecole_directe-evaluations-card-editor",_e);var ft=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),Ye=ft.prototype.html,ye=class extends x{render(){return!this.hass||!this._config?Ye``:Ye`
      ${this.buildEntityPickerField("Cpateur moyennes","entity",this._config.entity,"moyenne_generale")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header)}
      ${this.buildSwitchField("Display class average","display_class_average",this._config.display_class_average)}
      ${this.buildSwitchField("Compare with class average","compare_with_class_average",this._config.compare_with_class_average)}
      ${this.buildTextField("Compare with ratio","compare_with_ratio",this._config.compare_with_ratio,"")}
      ${this.buildSwitchField("Display class min","display_class_min",this._config.display_class_min)}
      ${this.buildSwitchField("Display class max","display_class_max",this._config.display_class_max)}
      ${this.buildSwitchField("Display overall average","display_overall_average",this._config.display_overall_average,!0)}
    `}};customElements.define("ecole_directe-moyennes-card-editor",ye);var _t=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),Ge=_t.prototype.html,ve=class extends x{render(){return!this.hass||!this._config?Ge``:Ge`
      ${this.buildEntityPickerField("Absences/Retards entity","entity",this._config.entity,"(absences|retards)")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header)}
      ${this.buildNumberField("Max","max",this._config.max)}
    `}};customElements.define("ecole_directe-absences-retards-card-editor",ve);
/*! Bundled license information:

lit-html/lit-html.js:
lit-html/directive.js:
lit-html/directives/unsafe-html.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
