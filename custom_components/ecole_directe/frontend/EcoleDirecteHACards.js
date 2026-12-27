var ee=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),M=ee.prototype.html,ht=ee.prototype.css,Q=class extends ee{static get properties(){return{config:{},hass:{},header_title:{type:String},no_data_message:{type:String}}}getCardHeader(){let t=this.hass.states[this.config.entity].attributes;if(t){let e=typeof t.prenom=="string"&&t.prenom.length>0?t.prenom:t.nom_complet;return M`<div class="ed-card-header">
        ${this.header_title} ${e}
      </div>`}return M`<div class="ed-card-no-data">
      Veuillez choisir une autre entité
    </div>`}noDataMessage(){return M`<div class="ed-card-no-data">${this.no_data_message}</div>`}render(){return!this.config||!this.hass?M`<div class="ed-card-no-data">
        Veuillez configurer la carte
      </div>`:this.hass.states[this.config.entity]?(this.initCard(),M` <ha-card id="${this.config.entity}-card">
        ${this.config.display_header?this.getCardHeader():""}
        ${this.getCardContent()}
      </ha-card>`):M`<div class="ed-card-no-data">
      Veuillez choisir une autre entité
    </div>`}setConfig(t){if(!t.entity)throw new Error("Vous devez d\xE9finir une entit\xE9");this.config={...this.getDefaultConfig(),...t}}getItems(){let t=[],e=this.hass.states[this.config.entity];return e&&e.attributes[this.items_attribute_key]&&t.push(...e.attributes[this.items_attribute_key]),t}static get styles(){return ht`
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
    `}},w=Q;var Te=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),y=Te.prototype.html,ut=Te.prototype.css;Date.prototype.getWeekNumber=function(){var o=new Date(+this);return o.setHours(0,0,0,0),o.setDate(o.getDate()+4-(o.getDay()||7)),Math.ceil(((o-new Date(o.getFullYear(),0,1))/864e5+1)/7)};function gt(o,t){return o.getFullYear()===t.getFullYear()&&o.getMonth()===t.getMonth()&&o.getDate()===t.getDate()}var te=class extends w{constructor(){super(...arguments);this.lunchBreakRendered=!1}initCard(){}getEndedLessonsMode(){let e=this.config.ended_lessons;return e==="hide"||e==="hidden"||e==="cache"||e==="cach\xE9"?"hide":e==="dim"?"dim":e==="none"||e==="normal"?"none":this.config.hide_ended_lessons||this.config.hide_past_lessons?"hide":this.config.dim_ended_lessons===!1?"none":"dim"}getBreakRow(e,i){return y` <tr class="lunch-break ${i?"lesson-ended":""}">
      <td></td>
      <td><span></span></td>
      <td colspan="2">
        <span class="lesson-name">${e}</span>
      </td>
    </tr>`}getTimetableRow(e){let i=new Date().getTime(),s=Date.parse(e.start_at),n=Date.parse(e.end_at),r=this.getEndedLessonsMode(),a=r==="hide",l=r==="dim",c=y``;if(this.config.display_lunch_break&&e.is_afternoon&&!this.lunchBreakRendered){let d=s<i;a&&d||(c=this.getBreakRow("Repas",l&&d)),this.lunchBreakRendered=!0}let p=y`
      <tr
        class="${e.is_annule?"lesson-canceled":e.is_modifie?"lesson-modified":""} ${l&&n<i?"lesson-ended":""}"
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
    `;return y`${c}${p}`}getFormattedDate(e){return new Date(e.start_at).toLocaleDateString("fr-FR",{weekday:"long",day:"2-digit",month:"2-digit"}).replace(/^(.)/,i=>i.toUpperCase())}getFormattedTime(e){return new Intl.DateTimeFormat("fr-FR",{hour:"numeric",minute:"numeric"}).format(new Date(e))}getDayHeader(e,i,s,n,r=!1){return y`<div class="ed-timetable-header">
      ${this.config.enable_slider?y`<span
            class="ed-timetable-header-arrow-left ${n===0?"disabled":""}"
            @click=${a=>this.changeDay("previous",a)}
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
            class="ed-timetable-header-arrow-right ${r?"disabled":""}"
            @click=${a=>this.changeDay("next",a)}
            >→</span
          >`:""}
    </div>`}changeDay(e,i){if(i.preventDefault(),i.target.classList.contains("disabled"))return;let s=i.target.parentElement.parentElement,n=s.previousElementSibling&&s.previousElementSibling.classList.contains("ed-timetable-day-wrapper"),r=s.nextElementSibling&&s.nextElementSibling.classList.contains("ed-timetable-day-wrapper"),a=null;e==="previous"&&n?a=s.previousElementSibling:e==="next"&&r&&(a=s.nextElementSibling),a&&(s.classList.remove("active"),a.classList.add("active"),n=a.previousElementSibling&&a.previousElementSibling.classList.contains("ed-timetable-day-wrapper"),r=a.nextElementSibling&&a.nextElementSibling.classList.contains("ed-timetable-day-wrapper"),a.querySelector(".ed-timetable-header-arrow-left")?.classList.toggle("disabled",!n),a.querySelector(".ed-timetable-header-arrow-right")?.classList.toggle("disabled",!r))}findRelatedWeekEntity(e,i,s){if(!e)return null;let n=["semaine_en_cours","semaine_suivante","semaine_apres_suivante","aujourd_hui","demain","jour_suivant"],r=null;for(let c of n)if(e.includes(c)){let p=e.replace(c,i);if(this.hass?.states?.[p])return p;r||(r=p);break}let a=["_1","_2","_3","_today","_tomorrow","_next_day"],l=null;for(let c of a)if(e.endsWith(c)){let p=e.slice(0,-c.length)+s;if(this.hass?.states?.[p])return p;l||(l=p);break}if(this.hass?.states){let p=this.hass.states[e]?.attributes?.prenom;for(let d of Object.keys(this.hass.states))if(d.startsWith("sensor.")&&d.includes(i)){let f=this.hass.states[d];if(p&&f?.attributes?.prenom===p)return d}for(let d of Object.keys(this.hass.states))if(d.startsWith("sensor.")&&(d.endsWith(s)||d.includes(`timetable${s}`))){let f=this.hass.states[d];if(p&&f?.attributes?.prenom===p)return d}}return r||l}getEntities(){if(this.config.entities&&Array.isArray(this.config.entities)&&this.config.entities.length>0)return this.config.entities;let e=this.config.entity;if(!e)return[];let i=[e];if(Array.isArray(this.config.display_weeks)){for(let a of this.config.display_weeks)if(typeof a=="string"){if(a.startsWith("sensor."))i.includes(a)||i.push(a);else if(a.includes("suivante")&&!a.includes("apres")&&!a.includes("apr\xE8s")){let l=this.findRelatedWeekEntity(e,"semaine_suivante","_2");l&&!i.includes(l)&&i.push(l)}else if(a.includes("apres")||a.includes("apr\xE8s")){let l=this.findRelatedWeekEntity(e,"semaine_apres_suivante","_3");l&&!i.includes(l)&&i.push(l)}}}let s=Number(this.config.show_weeks||this.config.weeks||0),n=this.config.display_next_week===!0||s>=2,r=this.config.display_week_after_next===!0||s>=3;if(n){let a=this.findRelatedWeekEntity(e,"semaine_suivante","_2");a&&!i.includes(a)&&i.push(a)}if(r){let a=this.findRelatedWeekEntity(e,"semaine_apres_suivante","_3");a&&!i.includes(a)&&i.push(a)}return i}getCardHeader(){let e=this.config.entity||this.config.entities&&this.config.entities[0];if(e&&this.hass?.states?.[e]){let i=this.hass.states[e].attributes;if(i){let s=typeof i.prenom=="string"&&i.prenom.length>0?i.prenom:i.nom_complet;return y`<div class="ed-card-header">
          ${this.header_title} ${s}
        </div>`}}return super.getCardHeader()}render(){if(!this.config||!this.hass)return y`<div class="ed-card-no-data">
        Veuillez configurer la carte
      </div>`;let e=this.getEntities();if(e.length===0)return y`<div class="ed-card-no-data">
        Veuillez choisir une autre entité
      </div>`;let i=[],s=!1,n=!1;for(let h of e){let g=this.hass.states[h];if(!g)continue;n=!0;let u=g.attributes["Emploi du temps"];if(!(!u||!Array.isArray(u))){if(u.length>0&&u[0]?.stored_in_store){let _=u[0].store_key;this._storedData&&this._storedData[_]?u=this._storedData[_]:(s=!0,this._fetchingKeys||(this._fetchingKeys={}),this._fetchingKeys[_]||(this._fetchingKeys[_]=!0,this.hass.callWS({type:"ecole_directe/get_stored_data",key:_}).then(x=>{this._storedData||(this._storedData={}),this._storedData[_]=x.data||[],this.requestUpdate()}).catch(x=>{console.error("Error fetching stored data for key",_,x)})))}Array.isArray(u)&&!u[0]?.stored_in_store&&i.push(...u)}}if(s)return y`<div class="ed-card-no-data">
        Chargement de l'emploi du temps...
      </div>`;if(!n)return y`<div class="ed-card-no-data">
        Veuillez choisir une autre entité
      </div>`;if(i.length===0)return y` <ha-card
        id="${this.config.entity}-card"
        class="${this.config.enable_slider?"ed-timetable-card-slider":""}"
      >
        ${this.config.display_header?this.getCardHeader():""}
        <div class="ed-card-no-data">${this.no_data_message}</div>
      </ha-card>`;let r=[],a=new Set;for(let h of i){if(!h||!h.start_at)continue;let g=`${h.start_at}_${h.end_at}_${h.lesson||""}_${h.groupe_id||""}`;a.has(g)||(a.add(g),r.push(h))}r.sort((h,g)=>{let u=new Date(h.start_at).getTime(),_=new Date(g.start_at).getTime();return u-_});let l=this.getEndedLessonsMode(),c=l==="hide",p=l==="dim",d=r;if(c){let h=Date.now();d=r.filter(g=>Date.parse(g.end_at)>h)}if(d.length===0)return y` <ha-card
        id="${this.config.entity}-card"
        class="${this.config.enable_slider?"ed-timetable-card-slider":""}"
      >
        ${this.config.display_header?this.getCardHeader():""}
        <div class="ed-card-no-data">${this.no_data_message}</div>
      </ha-card>`;let f=[],$=[];for(let h=0;h<d.length;h++){let g=d[h];if(g.isAnnule&&h<d.length-1){let S=d[h+1];if(g.start_at===S.start_at&&!S.isAnnule)continue}$.push(g);let u=this.getFormattedDate(g),_=h+1<d.length?d[h+1]:null,x=_?this.getFormattedDate(_):null;(!_||u!==x)&&$.length>0&&(f.push($),$=[])}let k=0;if(this.config.enable_slider){let h=new Date,g=-1;for(let u=0;u<f.length;u++){let _=f[u],x=_[_.length-1],S=new Date(x.end_at);if(gt(S,h)){g=u,this.config.switch_to_next_day&&S<h?k=Math.min(u+1,f.length-1):k=u;break}}if(g===-1&&this.config.switch_to_next_day)for(let u=0;u<f.length;u++){let _=f[u],x=_[_.length-1];if(new Date(x.end_at)>=h){k=u;break}}}let Ce=[];for(let h=0;h<f.length;h++){let g=f[h];this.lunchBreakRendered=!1;let u=null,_=null;for(let D of g)D.isAnnule||(u===null&&(u=D.start_at),_=D.end_at);u===null&&g.length>0&&(u=g[0].start_at,_=g[g.length-1].end_at);let x=[];for(let D=0;D<g.length;D++){let J=g[D];if(x.push(this.getTimetableRow(J)),this.config.display_free_time_slots&&D+1<g.length){let pt=new Date(J.end_at),Se=g[D+1],Fe=new Date(Se.start_at);if(J.is_morning===Se.is_morning&&Math.floor((Fe-pt)/1e3/60)>30){let Le=Fe<new Date;c&&Le||x.push(this.getBreakRow("Pas de cours",p&&Le))}}}let S=h===f.length-1;Ce.push(y`
        <div
          class="${this.config.enable_slider?"slider-enabled":""} ed-timetable-day-wrapper ${h===k?"active":""}"
        >
          ${this.getDayHeader(g[0],u,_,h,S)}
          <table>
            ${x}
          </table>
        </div>
      `)}return y` <ha-card
      id="${this.config.entity}-card"
      class="${this.config.enable_slider?"ed-timetable-card-slider":""}"
    >
      ${this.config.display_header?this.getCardHeader():""}
      ${Ce}
    </ha-card>`}setConfig(e){if(!e.entity&&(!e.entities||e.entities.length===0))throw new Error("Vous devez d\xE9finir une entit\xE9");let i={entity:null,entities:null,display_next_week:!1,display_week_after_next:!1,ended_lessons:"dim",display_header:!0,display_classroom:!0,display_teacher:!0,display_day_hours:!0,display_lunch_break:!0,enable_slider:!1,switch_to_next_day:!1,display_free_time_slots:!0};this.config={...i,...e},!this.config.entity&&Array.isArray(this.config.entities)&&this.config.entities.length>0&&(this.config.entity=this.config.entities[0]),this.header_title="Emploi du temps de ",this.no_data_message="Pas d'emploi du temps \xE0 afficher"}static get styles(){return ut`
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
    `}static getStubConfig(){return{display_header:!0,display_lunch_break:!0,display_classroom:!0,display_teacher:!0,display_day_hours:!0,ended_lessons:"dim",enable_slider:!1,display_free_time_slots:!0,switch_to_next_day:!1,display_next_week:!1,display_week_after_next:!1}}static getConfigElement(){return document.createElement("ecole_directe-emploi_temps-card-editor")}};customElements.define("ecole_directe-emploi_temps-card",te);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-emploi_temps-card",name:"Carte de l'emploi du temps pour Ecole Directe",description:"Affiche l'emploi du temps pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/hass-ecoledirecte/blob/main/docs/user/cartes.md#carte-emploi-du-temps-ecole_directe-emploi_temps-card"});var z=globalThis,Oe=o=>o,W=z.trustedTypes,He=W?W.createPolicy("lit-html",{createHTML:o=>o}):void 0,qe="$lit$",F=`lit$${Math.random().toFixed(9).slice(2)}$`,ze="?"+F,mt=`<${ze}>`,H=document,K=()=>H.createComment(""),I=o=>o===null||typeof o!="object"&&typeof o!="function",le=Array.isArray,ft=o=>le(o)||typeof o?.[Symbol.iterator]=="function",ie=`[ 	
\f\r]`,q=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Re=/-->/g,Me=/>/g,T=RegExp(`>|${ie}(?:([^\\s"'>=/]+)(${ie}*=${ie}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ne=/'/g,je=/"/g,Ie=/^(?:script|style|textarea|title)$/i,de=o=>(t,...e)=>({_$litType$:o,strings:t,values:e}),It=de(1),Bt=de(2),Ut=de(3),R=Symbol.for("lit-noChange"),v=Symbol.for("lit-nothing"),Pe=new WeakMap,O=H.createTreeWalker(H,129);function Be(o,t){if(!le(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return He!==void 0?He.createHTML(t):t}var _t=(o,t)=>{let e=o.length-1,i=[],s,n=t===2?"<svg>":t===3?"<math>":"",r=q;for(let a=0;a<e;a++){let l=o[a],c,p,d=-1,f=0;for(;f<l.length&&(r.lastIndex=f,p=r.exec(l),p!==null);)f=r.lastIndex,r===q?p[1]==="!--"?r=Re:p[1]!==void 0?r=Me:p[2]!==void 0?(Ie.test(p[2])&&(s=RegExp("</"+p[2],"g")),r=T):p[3]!==void 0&&(r=T):r===T?p[0]===">"?(r=s??q,d=-1):p[1]===void 0?d=-2:(d=r.lastIndex-p[2].length,c=p[1],r=p[3]===void 0?T:p[3]==='"'?je:Ne):r===je||r===Ne?r=T:r===Re||r===Me?r=q:(r=T,s=void 0);let $=r===T&&o[a+1].startsWith("/>")?" ":"";n+=r===q?l+mt:d>=0?(i.push(c),l.slice(0,d)+qe+l.slice(d)+F+$):l+F+(d===-2?a:$)}return[Be(o,n+(o[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},B=class o{constructor({strings:t,_$litType$:e},i){let s;this.parts=[];let n=0,r=0,a=t.length-1,l=this.parts,[c,p]=_t(t,e);if(this.el=o.createElement(c,i),O.currentNode=this.el.content,e===2||e===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(s=O.nextNode())!==null&&l.length<a;){if(s.nodeType===1){if(s.hasAttributes())for(let d of s.getAttributeNames())if(d.endsWith(qe)){let f=p[r++],$=s.getAttribute(d).split(F),k=/([.?@])?(.*)/.exec(f);l.push({type:1,index:n,name:k[2],strings:$,ctor:k[1]==="."?ae:k[1]==="?"?ne:k[1]==="@"?re:j}),s.removeAttribute(d)}else d.startsWith(F)&&(l.push({type:6,index:n}),s.removeAttribute(d));if(Ie.test(s.tagName)){let d=s.textContent.split(F),f=d.length-1;if(f>0){s.textContent=W?W.emptyScript:"";for(let $=0;$<f;$++)s.append(d[$],K()),O.nextNode(),l.push({type:2,index:++n});s.append(d[f],K())}}}else if(s.nodeType===8)if(s.data===ze)l.push({type:2,index:n});else{let d=-1;for(;(d=s.data.indexOf(F,d+1))!==-1;)l.push({type:7,index:n}),d+=F.length-1}n++}}static createElement(t,e){let i=H.createElement("template");return i.innerHTML=t,i}};function N(o,t,e=o,i){if(t===R)return t;let s=i!==void 0?e._$Co?.[i]:e._$Cl,n=I(t)?void 0:t._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(o),s._$AT(o,e,i)),i!==void 0?(e._$Co??(e._$Co=[]))[i]=s:e._$Cl=s),s!==void 0&&(t=N(o,s._$AS(o,t.values),s,i)),t}var se=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,s=(t?.creationScope??H).importNode(e,!0);O.currentNode=s;let n=O.nextNode(),r=0,a=0,l=i[0];for(;l!==void 0;){if(r===l.index){let c;l.type===2?c=new Y(n,n.nextSibling,this,t):l.type===1?c=new l.ctor(n,l.name,l.strings,this,t):l.type===6&&(c=new oe(n,this,t)),this._$AV.push(c),l=i[++a]}r!==l?.index&&(n=O.nextNode(),r++)}return O.currentNode=H,s}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},Y=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,s){this.type=2,this._$AH=v,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=N(this,t,e),I(t)?t===v||t==null||t===""?(this._$AH!==v&&this._$AR(),this._$AH=v):t!==this._$AH&&t!==R&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ft(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==v&&I(this._$AH)?this._$AA.nextSibling.data=t:this.T(H.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,s=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=B.createElement(Be(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===s)this._$AH.p(e);else{let n=new se(s,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(t){let e=Pe.get(t.strings);return e===void 0&&Pe.set(t.strings,e=new B(t)),e}k(t){le(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,s=0;for(let n of t)s===e.length?e.push(i=new o(this.O(K()),this.O(K()),this,this.options)):i=e[s],i._$AI(n),s++;s<e.length&&(this._$AR(i&&i._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=Oe(t).nextSibling;Oe(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},j=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,s,n){this.type=1,this._$AH=v,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=v}_$AI(t,e=this,i,s){let n=this.strings,r=!1;if(n===void 0)t=N(this,t,e,0),r=!I(t)||t!==this._$AH&&t!==R,r&&(this._$AH=t);else{let a=t,l,c;for(t=n[0],l=0;l<n.length-1;l++)c=N(this,a[i+l],e,l),c===R&&(c=this._$AH[l]),r||(r=!I(c)||c!==this._$AH[l]),c===v?t=v:t!==v&&(t+=(c??"")+n[l+1]),this._$AH[l]=c}r&&!s&&this.j(t)}j(t){t===v?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},ae=class extends j{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===v?void 0:t}},ne=class extends j{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==v)}},re=class extends j{constructor(t,e,i,s,n){super(t,e,i,s,n),this.type=5}_$AI(t,e=this){if((t=N(this,t,e,0)??v)===R)return;let i=this._$AH,s=t===v&&i!==v||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,n=t!==v&&(i===v||s);s&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},oe=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){N(this,t)}};var yt=z.litHtmlPolyfillSupport;yt?.(B,Y),(z.litHtmlVersions??(z.litHtmlVersions=[])).push("3.3.2");var Ue={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ve=o=>(...t)=>({_$litDirective$:o,values:t}),G=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var U=class extends G{constructor(t){if(super(t),this.it=v,t.type!==Ue.CHILD)throw Error(this.constructor.directiveName+"() can only be used in child bindings")}render(t){if(t===v||t==null)return this._t=void 0,this.it=t;if(t===R)return t;if(typeof t!="string")throw Error(this.constructor.directiveName+"() called with a non-string value");if(t===this.it)return this._t;this.it=t;let e=[t];return e.raw=e,this._t={_$litType$:this.constructor.resultType,strings:e,values:[]}}};U.directiveName="unsafeHTML",U.resultType=1;var X=Ve(U);var We=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),m=We.prototype.html,vt=We.prototype.css;Date.prototype.getWeekNumber=function(){var o=new Date(+this);return o.setHours(0,0,0,0),o.setDate(o.getDate()+4-(o.getDay()||7)),Math.ceil(((o-new Date(o.getFullYear(),0,1))/864e5+1)/7)};var bt=["mp3","m4a","aac","wav","ogg","oga","opus","flac"],wt=["mp4","webm","mov","m4v"],ce=class extends w{constructor(){super(...arguments);this.lunchBreakRendered=!1}initCard(){}getFormattedDate(e){return new Date(e).toLocaleDateString("fr-FR",{weekday:"long",day:"2-digit",month:"2-digit"}).replace(/^(.)/,i=>i.toUpperCase())}getDayHeader(e,i){return m`<div class="ed-devoir-header">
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
    </div>`}changeDay(e,i){if(i.preventDefault(),i.target.classList.contains("disabled"))return;let s=i.target.parentElement.parentElement,n=s.previousElementSibling&&s.previousElementSibling.classList.contains("ed-devoir-day-wrapper"),r=s.nextElementSibling&&s.nextElementSibling.classList.contains("ed-devoir-day-wrapper"),a=null;e==="previous"&&n?a=s.previousElementSibling:e==="next"&&r&&(a=s.nextElementSibling),a&&(s.classList.remove("active"),a.classList.add("active"),n=a.previousElementSibling&&a.previousElementSibling.classList.contains("ed-devoir-day-wrapper"),r=a.nextElementSibling&&a.nextElementSibling.classList.contains("ed-devoir-day-wrapper"),n||a.querySelector(".ed-devoir-header-arrow-left").classList.add("disabled"),r||a.querySelector(".ed-devoir-header-arrow-right").classList.add("disabled"))}getMediaKind(e){let i=String(e||"").split(".").pop().toLowerCase();return bt.includes(i)?"audio":wt.includes(i)?"video":"file"}async getDocumentUrl(e,i){let s=await this.hass.callWS({type:"auth/sign_path",path:`/api/ecole_directe/document/${encodeURIComponent(e.id)}${i?"?download=1":""}`,expires:3600});return this.hass.hassUrl(s.path)}setDocumentState(e,i){this._documentStates={...this._documentStates||{},[e.id]:i},this.requestUpdate()}async downloadDocument(e,i){i.preventDefault(),i.stopPropagation(),this.setDocumentState(e,"loading");try{let s=window.document.createElement("a");s.href=await this.getDocumentUrl(e,!0),s.download=e.libelle||"",s.rel="noopener",window.document.body.appendChild(s),s.click(),s.remove(),this.setDocumentState(e,null)}catch(s){console.error("Error downloading document",e.id,s),this.setDocumentState(e,"error")}}async playDocument(e,i,s){s.preventDefault(),s.stopPropagation();let n=this._player&&this._player.id===e.id;if(this.closePlayer(),!n){this.setDocumentState(e,"loading");try{let r=await this.getDocumentUrl(e,!1);this._player={id:e.id,kind:i,url:r},this.setDocumentState(e,null)}catch(r){console.error("Error opening document",e.id,r),this.setDocumentState(e,"error")}}}closePlayer(e=null){e&&(e.preventDefault(),e.stopPropagation());let i=this.shadowRoot?.querySelector(".devoir-document-player audio, .devoir-document-player video");i&&(i.pause(),i.removeAttribute("src"),i.load()),this._player&&(this._player=null,this.requestUpdate())}disconnectedCallback(){this.closePlayer(),super.disconnectedCallback()}getDocumentRow(e){let i=this.getMediaKind(e.libelle),s=this._documentStates?.[e.id],n=this._player&&this._player.id===e.id?this._player:null;return m`
      <div class="devoir-document">
        <span
          class="devoir-document-link"
          title="${i==="file"?"T\xE9l\xE9charger":"Lire"}"
          @click=${a=>i==="file"?this.downloadDocument(e,a):this.playDocument(e,i,a)}
        >
          <ha-icon icon="${i==="audio"?"mdi:file-music-outline":i==="video"?"mdi:file-video-outline":"mdi:file-document-outline"}"></ha-icon>
          <span>${e.libelle}</span>
        </span>
        ${i!=="file"?m`<ha-icon
              class="devoir-document-action"
              icon="mdi:download"
              title="Télécharger"
              @click=${a=>this.downloadDocument(e,a)}
            ></ha-icon>`:m``}
        ${s==="loading"?m`<span class="devoir-document-status">Chargement…</span>`:s==="error"?m`<span class="devoir-document-status error">Erreur</span>`:m``}
      </div>
      ${n?m`<div class="devoir-document-player">
            ${n.kind==="audio"?m`<audio controls autoplay src="${n.url}"></audio>`:m`<video
                  controls
                  autoplay
                  playsinline
                  src="${n.url}"
                ></video>`}
            <ha-icon
              class="devoir-document-action"
              icon="mdi:close"
              title="Fermer"
              @click=${a=>this.closePlayer(a)}
            ></ha-icon>
          </div>`:m``}
    `}isEffectuePending(e){return this._pendingEffectue?.has(e.devoir_id)??!1}setEffectuePending(e,i){let s=new Set(this._pendingEffectue||[]);i?s.add(e.devoir_id):s.delete(e.devoir_id),this._pendingEffectue=s,this.requestUpdate()}async toggleDevoirEffectue(e,i){if(i.preventDefault(),i.stopPropagation(),e.eleve_id==null||e.devoir_id==null){console.error("ecole_directe-devoirs-card: missing eleve_id/devoir_id on devoir",e);return}if(!this.isEffectuePending(e)){this.setEffectuePending(e,!0);try{await this.hass.callService("ecole_directe","devoir_effectue",{eleve_id:e.eleve_id,devoir_id:e.devoir_id,effectue:!e.effectue})}catch(s){console.error("Error calling devoir_effectue",e.devoir_id,s)}finally{this.setEffectuePending(e,!1)}}}getdevoirRow(e,i){if(!e)return m``;let s=e.description||e.short_description||"",n=(typeof s=="string"?s:String(s)).trim().replace(/\n/g,"<br />"),r=e.effectue,a=this.isEffectuePending(e);return m`
      <tr class="${r?"devoir-done":""}">
        <td class="devoir-detail">
          <label for="devoir-${i}">
            <span class="devoir-subject">${e.matiere||""}</span>
            ${e.interrogation?m`<span class="devoir-controle">(Contrôle)</span>`:m``}
          </label>
          <input type="checkbox" id="devoir-${i}" />
          <span class="devoir-description">${X(n)}</span>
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
            class="devoir-status-toggle ${a?"pending":""}"
            role="button"
            tabindex="0"
            title="${a?"Mise \xE0 jour\u2026":r?"Marquer comme non fait":"Marquer comme fait"}"
            @click=${l=>this.toggleDevoirEffectue(e,l)}
            >${a?m`<ha-icon class="spin" icon="mdi:loading"></ha-icon>`:r?m`<ha-icon icon="mdi:check"></ha-icon>`:m`<ha-icon icon="mdi:account-clock"></ha-icon>`}</span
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
      </div>`;let e=this.hass.states[this.config.entity];if(e){let i=e.attributes.Devoirs;if(i){if(i.length>0&&i[0].stored_in_store){let a=i[0].store_key;if(this._storedData&&this._storedData[a])i=this._storedData[a];else return this._fetchingKeys||(this._fetchingKeys={}),this._fetchingKeys[a]||(this._fetchingKeys[a]=!0,this.hass.callWS({type:"ecole_directe/get_stored_data",key:a}).then(l=>{this._storedData||(this._storedData={}),this._storedData[a]=l.data||[],this.requestUpdate()}).catch(l=>{console.error("Error fetching stored data for key",a,l)})),m`<div class="ed-card-no-data">Chargement des devoirs...</div>`}let s=[],n=[],r=0;if(i&&i.length>0){if(i[0].Erreur)return m`<div class="ed-card-no-data">${i[0].Erreur}</div>`;let a=this.getFormattedDate(i[0].date);for(let l=0;l<i.length;l++){let c=i[l],p=this.getFormattedDate(c.date);c.effectue===!0&&this.config.display_done_devoir===!1||(a!==p&&(n.length>0&&(s.push(this.getDayRow(i[l-1],n,r)),n=[]),a=p,r++),n.push(this.getdevoirRow(c,l)))}n.length>0&&s.push(this.getDayRow(i[i.length-1],n,r))}return s.length===0&&s.push(this.noDataMessage()),m` <ha-card
          id="${this.config.entity}-card"
          class="${this.config.enable_slider?"ed-devoir-card-slider":""}"
        >
          ${this.config.display_header?this.getCardHeader():""}
          ${s}
        </ha-card>`}}return m`<div class="ed-card-no-data">
      Veuillez choisir une autre entité
    </div>`}setConfig(e){if(!e.entity)throw new Error("Vous devez d\xE9finir une entit\xE9");let i={entity:null,display_header:!0,reduce_done_devoir:!0,display_done_devoir:!0,enable_slider:!1};this.config={...i,...e},this.header_title="Devoirs de ",this.no_data_message="Pas de devoirs \xE0 faire"}static get styles(){return vt`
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
    `}static getStubConfig(){return{display_header:!0,reduce_done_devoir:!0,display_done_devoir:!0,enable_slider:!1}}static getConfigElement(){return document.createElement("ecole_directe-devoirs-card-editor")}};customElements.define("ecole_directe-devoirs-card",ce);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-devoirs-card",name:"Carte des devoirs pour Ecole Directe",description:"Affiche les devoirs pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#devoirs"});var Ke=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),A=Ke.prototype.html,$t=Ke.prototype.css,pe=class extends w{initCard(){this.items_attribute_key="notes",this.header_title="Notes de ",this.no_data_message="Aucune note disponible"}getFormattedDate(t){return new Date(t).toLocaleDateString("fr-FR",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(/^(.)/,e=>e.toUpperCase())}getGradeRow(t){let e=parseFloat(t.note.replace(",",".")),i=[];if(this.config.compare_with_ratio!==null){let n=parseFloat(this.config.compare_with_ratio),r=e/parseFloat(t.sur.replace(",","."));i.push(r>=n?"above-ratio":"below-ratio")}else if(this.config.compare_with_class_average&&t.moyenne_classe){let n=parseFloat(t.moyenne_classe.replace(",","."));i.push(e>=n?"above-average":"below-average")}let s=t.note_sur;if(this.config.grade_format==="short"&&(s=t.note),this.config.display_new_grade_notice&&t.date_saisie){let n=new Date(t.date_saisie),r=new Date;n.getFullYear()===r.getFullYear()&&n.getMonth()===r.getMonth()&&n.getDate()===r.getDate()&&i.push("new-grade")}return A`
      <tr class="${i.join(" ")}">
        <td class="grade-color"><span></span></td>
        <td class="grade-description">
          <span class="grade-subject">${t.matiere}</span>
          ${this.config.display_comment?A`<span class="grade-comment">${t.commentaire}</span>`:""}
          ${this.config.display_date?A`<span class="grade-date"
                >${this.getFormattedDate(t.date)}</span
              >`:""}
          ${this.config.display_coefficient&&t.coefficient?A`<span class="grade-coefficient"
                >Coef. ${t.coefficient}</span
              >`:""}
        </td>
        <td class="grade-detail">
          ${t.non_significatif?A`<span class="grade-value non-significatif">${s}</span>`:A`<span class="grade-value">${s}</span>`}
          ${this.config.display_class_average&&t.moyenne_classe?A`<span class="grade-class-average"
                >Moy. ${t.moyenne_classe}</span
              >`:""}
          ${this.config.display_class_min&&t.min?A`<span class="grade-class-min">Min. ${t.min}</span>`:""}
          ${this.config.display_class_max&&t.max?A`<span class="grade-class-max">Max. ${t.max}</span>`:""}
        </td>
      </tr>
    `}getCardContent(){if(this.hass.states[this.config.entity]){let e=this.getItems(),i=this.config.max_grades??e.length,s=[],n=[];for(let r=0;r<i&&!(r>=e.length);r++){let a=e[r];s.push(this.getGradeRow(a))}return s.length>0?n.push(A`<table>
            ${s}
          </table>`):n.push(this.noDataMessage()),n}}getDefaultConfig(){return{grade_format:"full",display_header:!0,display_date:!0,display_comment:!0,display_class_average:!0,compare_with_class_average:!0,compare_with_ratio:null,display_coefficient:!0,display_class_min:!0,display_class_max:!0,display_new_grade_notice:!0,max_grades:null}}static get styles(){return $t`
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
    `}static getStubConfig(){return{grade_format:"full",display_header:!0,display_date:!0,display_comment:!0,display_class_average:!0,compare_with_class_average:!0,compare_with_ratio:null,display_coefficient:!0,display_class_min:!0,display_class_max:!0,display_new_grade_notice:!0,max_grades:null}}static getConfigElement(){return document.createElement("ecole_directe-notes-card-editor")}};customElements.define("ecole_directe-notes-card",pe);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-notes-card",name:"Carte des notes pour Ecole Directe",description:"Affiche les notes pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#notes"});var Ye=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),L=Ye.prototype.html,xt=Ye.prototype.css,he=class extends w{initCard(){this.items_attribute_key="Disciplines",this.header_title="Moyennes de ",this.no_data_message="Aucune moyenne"}getOverallAverageRow(){let t=`${this.config.entity}`;if(!this.hass.states[t])return L``;let e=this.hass.states[t].state;if(!e)return L``;let i=parseFloat(e.replace(",",".")),s=[];if(this.config.compare_with_ratio!==null){let n=parseFloat(this.config.compare_with_ratio);s.push(i>=n?"above-ratio":"below-ratio")}return L`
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
    `}getAverageRow(t){let e=parseFloat(t.moyenne.replace(",",".")),i=[];if(this.config.compare_with_ratio!==null){let s=parseFloat(this.config.compare_with_ratio);i.push(e>=s?"above-ratio":"below-ratio")}else if(this.config.compare_with_class_average&&t.moyenneClasse){let s=parseFloat(t.moyenneClasse.replace(",","."));i.push(e>=s?"above-average":"below-average")}return L`
      <tr class="${i.join(" ")}">
        <td class="average-color">
          <span style="background-color:Grey"></span>
        </td>
        <td class="average-description">
          <span class="average-subject">${t.nom}</span>
        </td>
        <td class="average-detail">
          <span class="average-value">${t.moyenne}</span>
          ${this.config.display_class_average&&t.moyenneClasse?L`<span class="average-class-average"
                >Classe ${t.moyenneClasse}</span
              >`:""}
          ${this.config.display_class_min&&t.moyenneMin?L`<span class="average-class-min"
                >Min. ${t.moyenneMin}</span
              >`:""}
          ${this.config.display_class_max&&t.moyenneMax?L`<span class="average-class-max"
                >Max. ${t.moyenneMax}</span
              >`:""}
        </td>
      </tr>
    `}getCardContent(){if(this.hass.states[this.config.entity]){let e=this.getItems(),i=[],s=[];this.config.display_overall_average&&s.push(this.getOverallAverageRow());for(let n=0;n<e.length;n++){let r=e[n];s.push(this.getAverageRow(r))}return s.length>0?i.push(L`<table>
            ${s}
          </table>`):i.push(this.noDataMessage()),i}return[]}getDefaultConfig(){return{display_header:!0,display_class_average:!0,compare_with_class_average:!0,compare_with_ratio:null,display_class_min:!0,display_class_max:!0,display_overall_average:!0}}static get styles(){return xt`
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
    `}static getStubConfig(){return{display_header:!0,display_class_average:!0,compare_with_class_average:!0,compare_with_ratio:null,display_class_min:!0,display_class_max:!0}}static getConfigElement(){return document.createElement("ecole_directe-moyennes-card-editor")}};customElements.define("ecole_directe-moyennes-card",he);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-moyennes-card",name:"Carte des moyennes pour Ecole Directe",description:"Affiche les moyennes pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#moyennes"});var Ge=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),C=Ge.prototype.html,Et=Ge.prototype.css,ue=class extends w{initCard(){this.items_attribute_key="Evaluations",this.header_title="Evaluations de ",this.no_data_message="Pas d'\xE9valuation \xE0 afficher"}getFormattedDate(t){return new Date(t).toLocaleDateString("fr-FR",{weekday:"short",day:"2-digit",month:"2-digit"}).replace(/^(.)/,e=>e.toUpperCase())}getAcquisitionRow(t,e){return C`
      <tr class="acquisition-row acquisition-row-${e}">
        <td></td>
        <td colspan="2">
          <div class="acquisition-item">
            <span class="acquisition-description">
              <span class="acquisition-label">${t.competence}</span>${t.descriptif?C`<span class="acquisition-detail">${t.descriptif}</span>`:""}
            </span>
            ${this.getAcquisitionIcon(t)}
          </div>
        </td>
      </tr>
    `}getAcquisitionIcon(t){let e=this.config.mapping_evaluations[t.valeur]||t.valeur,i="";return e==="Inconnu"&&(i="?"),e==="-1"&&(i="A"),e==="-2"&&(i="D"),e==="-3"&&(i="N"),C`
      <div class="acquisition-status">
        <span
          title="${t.level||""}"
          class="acquisition-icon acquisition-icon${e}"
        >
          ${i}
        </span>
      </div>
    `}toggleEvaluation(t){let e=t.currentTarget,i=e.closest(".evaluation-group");i&&i.classList.toggle("open",e.checked)}getEvaluationRow(t,e){let i=t.elements_programme,s=[],n=[],r="grey";for(let a=0;a<i.length;a++)s.push(this.getAcquisitionIcon(i[a])),n.push(this.getAcquisitionRow(i[a],e));return C`
      <tbody class="evaluation-group">
        <tr class="evaluation-row">
          <td class="evaluation-color">
            <span style="background-color:${r}"></span>
          </td>
          <td class="evaluation-description">
            <label for="evaluation-full-detail-${e}">
              <span class="evaluation-subject">${t.matiere}</span>
            </label>
            <input type="checkbox" id="evaluation-full-detail-${e}" @change="${this.toggleEvaluation}" />
            ${this.config.display_comment?C`<span class="evaluation-comment">${t.devoir}</span>`:""}
            ${this.config.display_date?C`<span class="evaluation-date"
                  >${this.getFormattedDate(t.date)}</span
                >`:""}
          </td>
          <td class="evaluation-detail">${s}</td>
        </tr>
        ${n}
      </tbody>
    `}getLegendHeader(){let e=this.hass.states[this.config.entity]?.attributes?.level_mapping;return e?C`
      <div class="evaluation-legend">
        <span class="legend-item"><span class="acquisition-icon acquisition-icon4"></span> ${e[4]}</span>
        <span class="legend-item"><span class="acquisition-icon acquisition-icon3"></span> ${e[3]}</span>
        <span class="legend-item"><span class="acquisition-icon acquisition-icon2"></span> ${e[2]}</span>
        <span class="legend-item"><span class="acquisition-icon acquisition-icon1"></span> ${e[1]}</span>
        <span class="legend-item"><span class="acquisition-icon acquisition-icon-1">A</span> ${e[-1]}</span>
        <span class="legend-item"><span class="acquisition-icon acquisition-icon-2">D</span> ${e[-2]}</span>
        <span class="legend-item"><span class="acquisition-icon acquisition-icon-3">N</span> ${e[-3]}</span>
      </div>
    `:C``}getCardContent(){if(this.hass.states[this.config.entity]){let e=this.getItems(),i=this.config.max_evaluations??e.length,s=[],n=[];n.push(this.getLegendHeader());for(let r=0;r<i&&!(r>=e.length);r++){let a=e[r];s.push(this.getEvaluationRow(a,r))}return s.length>0?n.push(C`<table>
            ${s}
          </table>`):n.push(this.noDataMessage()),n}return[]}getDefaultConfig(){return{display_header:!0,display_description:!0,display_teacher:!0,display_date:!0,display_comment:!0,max_evaluations:null,mapping_evaluations:{}}}static get styles(){return Et`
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
      .acquisition-icon4 {
        background-color: rgb(0, 112, 192);
      }
      .acquisition-icon3 {
        background-color: rgb(0, 176, 80);
      }
      .acquisition-icon2 {
        background-color: rgb(255, 192, 0);
      }
      .acquisition-icon1 {
        background-color: rgb(255, 0, 0);
      }
      .acquisition-icon-1,
      .acquisition-icon-2,
      .acquisition-icon-3,
      .acquisition-iconInconnu {
        background-color: rgb(255, 255, 255);
        color: rgb(0, 0, 0);
        font-weight: normal;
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
    `}static getStubConfig(){return{display_header:!0,display_description:!0,display_teacher:!0,display_date:!0,display_comment:!0,max_evaluations:null,mapping_evaluations:{}}}static getConfigElement(){return document.createElement("ecole_directe-evaluations-card-editor")}};customElements.define("ecole_directe-evaluations-card",ue);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-evaluations-card",name:"Carte des \xE9valuations pour Ecole Directe",description:"Affiche les \xE9valuations pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#evaluations"});var Xe=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),V=Xe.prototype.html,At=Xe.prototype.css,ge=class extends w{getAbsencesRetardsRow(t){let e=V`
      <tr>
        <td class="absence-status">
          <span
            >${t.justifie?V`<ha-icon icon="mdi:check"></ha-icon>`:V`<ha-icon icon="mdi:clock-alert-outline"></ha-icon>`}</span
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
    `;return V`${e}`}initCard(){this.hass.states[this.config.entity].attributes.Absences?(this.items_attribute_key="Absences",this.header_title="Absences de ",this.no_data_message="Aucune absence"):(this.items_attribute_key="Retards",this.header_title="Retards de ",this.no_data_message="Aucun retard")}getCardContent(){if(this.hass.states[this.config.entity]){let e=this.getItems(),i=[],s=[];for(let n=0;n<e.length&&!(this.config.max&&this.config.max<n);n++)s.push(this.getAbsencesRetardsRow(e[n]));return e.length>0?i.push(V`<table>
            ${s}
          </table>`):i.push(this.noDataMessage()),i}}getDefaultConfig(){return{display_header:!0,max:null}}static get styles(){return At`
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
    `}static getStubConfig(){return{display_header:!0,max:null}}static getConfigElement(){return document.createElement("ecole_directe-absences-retards-card-editor")}};customElements.define("ecole_directe-absences-retards-card",ge);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-absences-retards-card",name:"Carte Absences/Retards pour Ecole Directe",description:"Affiche les absences ou les retards pour Ecole Directe",documentationURL:"https://github.com/hacf-fr/EcoleDirecteHACards?tab=readme-ov-file#absences"});var Ze=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),E=Ze.prototype.html,kt=Ze.prototype.css,Dt={ajoutDossier:"Ajout d'un dossier",ajoutFichier:"Ajout d'un fichier",suppressionFich:"Vidage corbeille d'un fichier",suppressionDoss:"Vidage corbeille d'un dossier",renommeDossier:"Renommage d'un dossier",renommeFichier:"Renommage d'un fichier",sendToTrashDoss:"Mise \xE0 la corbeille d'un dossier",sendToTrashFich:"Mise \xE0 la corbeille d'un fichier",restauDoss:"Restauration d'un dossier",restauFich:"Restauration d'un fichier"},me=class extends w{initCard(){}render(){if(!this.config||!this.hass)return E`<div class="ed-card-no-data">
        Veuillez configurer la carte
      </div>`;if(!this.hass.states[this.config.entity])return E`<div class="ed-card-no-data">
        Veuillez choisir une autre entité
      </div>`;this.initCard();let t=this.getHtmlMode()==="full_html",e=this.getCardStyle(t);return E`<ha-card
      id="${this.config.entity}-card"
      class="${t?"full-html":""}"
      style="${e}"
    >
      ${this.config.display_header?this.getCardHeader():""}
      ${this.getCardContent()}
    </ha-card>`}getCardStyle(t){return""}getHtmlMode(){return this.config.allow_html==="full_html"||this.config.allow_html==="sanitize"?this.config.allow_html:"text"}decodeContent(t,e="text"){let i=t.replace(/\s+/g,"").replace(/-/g,"+").replace(/_/g,"/"),s=t;if(i.length>0&&i.length%4!==1&&/^[A-Za-z0-9+/]*={0,2}$/.test(i))try{let n=atob(i.padEnd(Math.ceil(i.length/4)*4,"=")),r=Uint8Array.from(n,l=>l.charCodeAt(0)),a=new TextDecoder("utf-8",{fatal:!0}).decode(r);/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(a)||(s=a)}catch{s=t}return e==="full_html"?s:e==="sanitize"?this.sanitizeHtml(s):this.htmlToText(s)}htmlToText(t){let e=t.replace(/<br\s*\/?>/gi,`
`).replace(/<\/(?:p|div|li|h[1-6])\s*>/gi,`
`),i=new DOMParser().parseFromString(e,"text/html");return i.querySelectorAll("script, style, iframe, object, embed").forEach(s=>s.remove()),(i.body.textContent||"").replace(/\n{3,}/g,`

`).trim()}sanitizeHtml(t){let e=new Set(["A","B","BLOCKQUOTE","BR","DIV","EM","H1","H2","H3","H4","H5","H6","I","LI","OL","P","SPAN","STRONG","U","UL"]),i=new DOMParser().parseFromString(t,"text/html"),s=n=>{for(let r of Array.from(n.childNodes)){if(!(r instanceof Element))continue;let a=r;if(["SCRIPT","STYLE","IFRAME","OBJECT","EMBED","SVG","MATH"].includes(a.tagName)){a.remove();continue}if(s(a),!e.has(a.tagName)){a.replaceWith(...Array.from(a.childNodes));continue}let l=a.tagName==="A"?a.getAttribute("href"):null;for(let c of Array.from(a.attributes))a.removeAttribute(c.name);if(l&&a.tagName==="A")try{let c=new URL(l,document.baseURI);["http:","https:","mailto:"].includes(c.protocol)&&(a.setAttribute("href",c.href),a.setAttribute("rel","noopener noreferrer"),a.setAttribute("target","_blank"))}catch{}}};return s(i.body),i.body.innerHTML}getWorkspaceAttributes(){let t=this.hass.states[this.config.entity]?.attributes||{};if(!t.stored_in_store||!t.store_key)return t;let e=t.store_key;return this._storedData?.[e]?this._storedData[e]:(!this._fetchingKeys?.[e]&&!this._storeErrors?.[e]&&(this._fetchingKeys={...this._fetchingKeys||{},[e]:!0},this.hass.callWS({type:"ecole_directe/get_stored_data",key:e}).then(i=>{if(!i.data||typeof i.data!="object")throw new Error(`No stored workspace data found for ${e}`);this._storedData={...this._storedData||{},[e]:i.data},this.requestUpdate()}).catch(i=>{console.error("Error fetching stored workspace data",e,i),this._storeErrors={...this._storeErrors||{},[e]:!0},this.requestUpdate()}).finally(()=>{let i={...this._fetchingKeys||{}};delete i[e],this._fetchingKeys=i})),null)}getWorkspaceContentOrLoading(){let t=this.hass.states[this.config.entity]?.attributes||{},e=this.getWorkspaceAttributes();if(e)return{attributes:e};let i=t.store_key;return{loading:E`<div class="ed-card-no-data">
        ${this._storeErrors?.[i]?"Impossible de charger les donn\xE9es de l'espace de travail":"Chargement des donn\xE9es de l'espace de travail..."}
      </div>`}}getCardHeader(){let e=this.getWorkspaceAttributes()?.["Espace de travail"],i=this.getFirstValue(e,["titre","nom"]);return E`<div class="workspace-header">
      ${i?`Espace de travail : ${i}`:"Espace de travail"}
    </div>`}getLatestItems(t,e){return Array.isArray(t)?t.map((i,s)=>({item:i,index:s,timestamp:this.getTimestamp(i)})).sort((i,s)=>i.timestamp!==null&&s.timestamp!==null?s.timestamp-i.timestamp:i.timestamp!==null?-1:s.timestamp!==null?1:i.index-s.index).slice(0,e).map(({item:i})=>i):[]}getLimit(t,e){let i=Number(t??e);return Number.isFinite(i)?Math.max(0,Math.floor(i)):e}getTimestamp(t){let e=this.getFirstValue(t,["creeLe","date"]);if(e===null)return null;if(typeof e=="number")return e<1e12?e*1e3:e;let i=String(e).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+à\s+(\d{1,2}):(\d{2}))?/),s=i?new Date(Number(i[3]),Number(i[2])-1,Number(i[1]),Number(i[4]||0),Number(i[5]||0)).getTime():Date.parse(String(e));return Number.isNaN(s)?null:s}getFirstValue(t,e){if(!t||typeof t!="object")return null;for(let i of e){let s=t[i];if(s!=null&&typeof s!="object"&&String(s).trim()!=="")return s}return null}getItem(t){let e=this.getFirstValue(t,["resume","descriptif","contenu","texte","message","description","commentaire"]),i=typeof e=="string"?this.decodeContent(e,this.getHtmlMode()):e,s=this.getHtmlMode(),n=this.getFirstValue(t,["creeLe","date"]),r=this.getCloudDetails(t);return E`<article><hr />
      ${i?E`<div class="item-content">
            ${s==="text"?i:X(i)}
          </div>`:""}
      ${r.map(a=>E`<div class="cloud-details">
          ${a.action?E`Action : ${a.action}<br />`:""}
          ${a.unc?E`Chemin : ${a.unc}`:""}
        </div>`)}
      ${n?E`<div class="item-date">${n}</div>`:""}
    </article>`}getCloudDetails(t){let e=t?.cloud_details;return!e||typeof e!="object"?[]:(Array.isArray(e)?e:Array.isArray(e.data)?e.data:e.data&&typeof e.data=="object"?[e.data]:"action"in e||"unc"in e?[e]:[]).filter(s=>s&&typeof s=="object"&&(s.action||s.unc)).map(s=>({action:Dt[s.action]||s.action,unc:s.unc}))}static get styles(){return kt`
      ${super.styles}
      section {
        padding: 0 12px 12px;
      }
      .item-content {
        padding-top: 4px;
        font-weight: normal;
        overflow-wrap: anywhere;
      }
      .cloud-details {
        padding-top: 4px;
        overflow-wrap: anywhere;
      }
      .item-date,
      .empty {
        padding-top: 4px;
        color: var(--secondary-text-color);
        font-size: 0.9em;
        font-weight: normal;
      }
      .workspace-header {
        padding: 12px;
        text-align: center;
        font-weight: bold;
        font-size: 1em;
      }
    `}},Z=me;var Qe=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),Je=Qe.prototype.html,Ct=Qe.prototype.css,fe=class extends Z{getCardStyle(t){return t?"background-color: rgb(217, 237, 247);":""}getCardContent(){let t=this.getWorkspaceContentOrLoading();if("loading"in t)return t.loading;let{attributes:e}=t,i=this.getLatestItems(e["Post-it"],this.getLimit(this.config.max_postits,2));return Je`<section>
      ${i.length?i.map(s=>this.getItem(s)):Je`<p class="empty">Aucun post-it</p>`}
    </section>`}getDefaultConfig(){return{display_header:!0,max_postits:2,allow_html:"text"}}static getStubConfig(){return{display_header:!0,max_postits:2,allow_html:"text"}}static getConfigElement(){return document.createElement("ecole_directe-postits-card-editor")}static get styles(){return Ct`
      ${super.styles}
      ha-card.full-html,
      ha-card.full-html * {
        color: #000 !important;
      }
      article {
        padding: 8px 0;
        border-top: 1px solid var(--divider-color);
      }
    `}};customElements.define("ecole_directe-postits-card",fe);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-postits-card",name:"Carte Post-it Ecole Directe",description:"Affiche les derniers post-it d'un espace de travail"});var tt=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),et=tt.prototype.html,St=tt.prototype.css,_e=class extends Z{getHtmlMode(){return"text"}getCardContent(){let t=this.getWorkspaceContentOrLoading();if("loading"in t)return t.loading;let{attributes:e}=t,i=this.getLatestItems(e.Activit\u00E9s,this.getLimit(this.config.max_activities,5));return et`<section>
      <h2>Activités</h2>
      ${i.length?i.map(s=>this.getItem(s)):et`<p class="empty">Aucune activité</p>`}
    </section>`}getDefaultConfig(){return{display_header:!0,max_activities:5}}static getStubConfig(){return{display_header:!0,max_activities:5}}static getConfigElement(){return document.createElement("ecole_directe-activites-card-editor")}static get styles(){return St`
      ${super.styles}
      h2 {
        margin: 12px 0 6px;
        font-size: 1em;
      }
      article {
        padding: 8px 0;
        border-top: 1px solid var(--divider-color);
      }
    `}};customElements.define("ecole_directe-activites-card",_e);window.customCards=window.customCards||[];window.customCards.push({type:"ecole_directe-activites-card",name:"Carte Activit\xE9s Ecole Directe",description:"Affiche les derni\xE8res activit\xE9s d'un espace de travail"});var ve=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),P=ve.prototype.html,Ft=ve.prototype.css,ye=class extends ve{static get properties(){return{hass:{},_config:{}}}setConfig(t){this._config=t,this.loadEntityPicker()}_valueChanged(t){let e=Object.assign({},this._config);if(typeof t.target.checked<"u")e[t.target.configValue]=t.target.checked;else{let s=typeof t.detail?.value<"u"?t.detail.value:t.target.value;e[t.target.configValue]=s==""?null:s}this._config=e;let i=new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0});this.dispatchEvent(i)}buildSelectField(t,e,i,s,n){let r=[];for(let a=0;a<i.length;a++){let l=i[a];r.push(P`<ha-dropdown-item .value="${l.value}">${l.label}</ha-dropdown-item>`)}return P`
      <ha-select
        label="${t}"
        .value=${s||n}
        .configValue=${e}
        @selected=${this._valueChanged}
        @closed=${a=>a.stopPropagation()}
      >
        ${r}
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
    `}buildNumberField(t,e,i,s,n){return P`
      <ha-input
        type="number"
        step="${n||1}"
        label="${t}"
        .value=${i||s}
        .configValue=${e}
        @change=${this._valueChanged}
      >
      </ha-input>
    `}buildTextField(t,e,i,s){return P`
      <ha-input
        label="${t}"
        .value=${i||s}
        .configValue=${e}
        @change=${this._valueChanged}
        @keyup=${this._valueChanged}
      >
      </ha-input>
    `}buildEntityPickerField(t,e,i,s){let n=new RegExp("ed_(.*)_"+s);return P`
      <ha-entity-picker
        label="${t}"
        .hass=${this.hass}
        .value=${i||""}
        .configValue=${e}
        .includeDomains="sensor"
        .entityFilter="${r=>n.test(r.entity_id)}"
        @value-changed=${this._valueChanged}
        allow-custom-entity
      ></ha-entity-picker>
    `}async loadEntityPicker(){if(window.customElements.get("ha-entity-picker"))return;await(await(await window.loadCardHelpers()).createCardElement({type:"entities",entities:[]})).constructor.getConfigElement()}static get styles(){return Ft`
      ha-formfield {
        display: block;
        padding-top: 20px;
        clear: right;
      }
      ha-formfield > ha-switch {
        float: right;
      }
      ha-select,
      ha-input {
        clear: right;
        width: 100%;
        padding-top: 15px;
      }
    `}},b=ye;var Lt=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),it=Lt.prototype.html,be=class extends b{render(){if(!this.hass||!this._config)return it``;let t=this._config.entity||Array.isArray(this._config.entities)&&this._config.entities[0]||"";return it`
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
    `}};customElements.define("ecole_directe-emploi_temps-card-editor",be);var Tt=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),st=Tt.prototype.html,we=class extends b{render(){return!this.hass||!this._config?st``:st`
      ${this.buildEntityPickerField("Devoir entity","entity",this._config.entity,"devoirs($|_(semaine_en_cours|semaine_suivante|semaine_apres_suivante|aujourd_hui|demain|jour_suivant))")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header)}
      ${this.buildSwitchField("Reduce done devoir","reduce_done_devoir",this._config.reduce_done_devoir)}
      ${this.buildSwitchField("Display done devoir","display_done_devoir",this._config.display_done_devoir)}
      ${this.buildSwitchField("Enable slider","enable_slider",this._config.enable_slider,!1)}
    `}};customElements.define("ecole_directe-devoirs-card-editor",we);var Ot=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),at=Ot.prototype.html,$e=class extends b{render(){return!this.hass||!this._config?at``:at`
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
    `}};customElements.define("ecole_directe-notes-card-editor",$e);var Ht=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),nt=Ht.prototype.html,xe=class extends b{render(){return!this.hass||!this._config?nt``:nt`
      ${this.buildEntityPickerField("Evaluations entity","entity",this._config.entity,"evaluations")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header)}
      ${this.buildSwitchField("Display description","display_description",this._config.display_description)}
      ${this.buildSwitchField("Display teacher","display_teacher",this._config.display_teacher)}
      ${this.buildSwitchField("Display date","display_date",this._config.display_date)}
      ${this.buildSwitchField("Display comment","display_comment",this._config.display_comment)}
      ${this.buildNumberField("Max evaluations","max_evaluations",this._config.max_evaluations)}
    `}};customElements.define("ecole_directe-evaluations-card-editor",xe);var Rt=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),rt=Rt.prototype.html,Ee=class extends b{render(){return!this.hass||!this._config?rt``:rt`
      ${this.buildEntityPickerField("Cpateur moyennes","entity",this._config.entity,"moyenne_generale")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header)}
      ${this.buildSwitchField("Display class average","display_class_average",this._config.display_class_average)}
      ${this.buildSwitchField("Compare with class average","compare_with_class_average",this._config.compare_with_class_average)}
      ${this.buildTextField("Compare with ratio","compare_with_ratio",this._config.compare_with_ratio,"")}
      ${this.buildSwitchField("Display class min","display_class_min",this._config.display_class_min)}
      ${this.buildSwitchField("Display class max","display_class_max",this._config.display_class_max)}
      ${this.buildSwitchField("Display overall average","display_overall_average",this._config.display_overall_average,!0)}
    `}};customElements.define("ecole_directe-moyennes-card-editor",Ee);var Mt=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),ot=Mt.prototype.html,Ae=class extends b{render(){return!this.hass||!this._config?ot``:ot`
      ${this.buildEntityPickerField("Absences/Retards entity","entity",this._config.entity,"(absences|retards)")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header)}
      ${this.buildNumberField("Max","max",this._config.max)}
    `}};customElements.define("ecole_directe-absences-retards-card-editor",Ae);var Nt=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),lt=Nt.prototype.html,ke=class extends b{render(){return!this.hass||!this._config?lt``:lt`
      ${this.buildEntityPickerField("Espace de travail","entity",this._config.entity,"(espace|workspace)")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header,!0)}
      ${this.buildSelectField("Format du contenu","allow_html",[{value:"text",label:"Texte uniquement"},{value:"sanitize",label:"HTML assaini"},{value:"full_html",label:"HTML complet (non assaini, risque de s\xE9curit\xE9)"}],this._config.allow_html===!0?"sanitize":this._config.allow_html||"text")}
      ${this.buildNumberField("Nombre de post-it","max_postits",this._config.max_postits??2,0,1)}
    `}};customElements.define("ecole_directe-postits-card-editor",ke);var ct=Object.getPrototypeOf(customElements.get("ha-panel-lovelace")),dt=ct.prototype.html,jt=ct.prototype.css,De=class extends b{render(){return!this.hass||!this._config?dt``:dt`
      ${this.buildEntityPickerField("Espace de travail","entity",this._config.entity,"(espace|workspace)")}
      ${this.buildSwitchField("Display header","display_header",this._config.display_header,!0)}
      ${this.buildNumberField("Nombre d'activit\xE9s","max_activities",this._config.max_activities,5,1)}
    `}static get styles(){return jt`
      ${super.styles}
      .number-field {
        display: block;
        padding-top: 15px;
        color: var(--primary-text-color);
        font-size: 14px;
      }
      .number-field span {
        display: block;
        padding-bottom: 6px;
      }
      .number-field input {
        box-sizing: border-box;
        width: 100%;
        min-height: 40px;
        padding: 8px 12px;
        border: 1px solid var(--divider-color);
        border-radius: 4px;
        background: var(--card-background-color, var(--primary-background-color));
        color: var(--primary-text-color);
        font: inherit;
      }
    `}};customElements.define("ecole_directe-activites-card-editor",De);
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
