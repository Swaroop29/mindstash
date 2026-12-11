const hasLocalBackend = !document.documentElement.hasAttribute("data-static") && ["localhost","127.0.0.1"].includes(location.hostname);
const notes = new Map(readList("notes", []).filter(pair => Array.isArray(pair) && pair.length === 2 && pair.every(value => typeof value === "string")));
function readerExtras(card) {
  const quickRead = mountQuickRead(card);
  const section = document.createElement("section");
  const label = document.createElement("label");
  label.htmlFor = "idea-note";
  label.textContent = "My note";
  const input = document.createElement("textarea");
  input.id = label.htmlFor;
  input.className = "search-field";
  input.rows = 2;
  input.value = notes.get(card.key) || "";
  input.oninput = () => {
    if (input.value) notes.set(card.key, input.value);
    else notes.delete(card.key);
    writeList("notes", [...notes]);
  };
  section.append(label, input);
  const feedback = new Set(readList("less-like-this",[]));
  const less = action(feedback.has(card.key) ? "Undo show less" : "Show less in For you", () => {
    if (feedback.has(card.key)) feedback.delete(card.key); else feedback.add(card.key);
    writeList("less-like-this",[...feedback]);
    less.textContent = feedback.has(card.key) ? "Undo show less" : "Show less in For you";
    announce("Feed preference updated");
  });
  section.append(less);
  appendSpeech(section,reader,[card.title,...quickRead]);
  const tools = document.createElement("details");
  tools.className = "reading-tools";
  const summary = document.createElement("summary");
  summary.textContent = "Notes and collections";
  tools.append(summary, section, collectionEditor(card));
  reader.querySelector(".reader-body").append(tools);
}
function appendSpeech(section,dialog,passages) {
  if (!("speechSynthesis" in window)) {
    const hint = document.createElement("small"); hint.textContent = "Speech is unavailable in this browser.";
    section.append(hint); return;
  }
    const parts = passages.flatMap(text => text.match(/[^.!?]+[.!?]*|[.!?]+/g) || []);
    let part = 0, offset = 0, active = null, state = "idle";
    function controls(next) {
      state = next;
      listen.textContent = next === "idle" ? "Listen" : "Stop listening";
      pause.hidden = next === "idle";
      pause.textContent = next === "paused" ? "Resume speech" : "Pause speech";
    }
    function cancelCurrent() {
      active = null;
      speechSynthesis.cancel();
    }
    function speakPart() {
      if (!section.isConnected || !dialog.open || part >= parts.length) { controls("idle"); return; }
      const start = offset;
      const voice = new SpeechSynthesisUtterance(parts[part].slice(start));
      active = voice;
      voice.onboundary = event => {
        if (active === voice && event.name === "word") offset = start + event.charIndex;
      };
      voice.onend = () => {
        if (active !== voice) return;
        active = null; part++; offset = 0; speakPart();
      };
      voice.onerror = () => {
        if (active !== voice) return;
        active = null; controls("idle");
        if (section.isConnected && dialog.open) announce("Speech unavailable on this device");
      };
      speechSynthesis.speak(voice);
    }
    const listen = action("Listen", () => {
      if (state !== "idle") { cancelCurrent(); controls("idle"); return; }
      part = 0; offset = 0; controls("playing"); speakPart();
    });
    const pause = action("Pause speech", () => {
      if (state === "playing") { cancelCurrent(); controls("paused"); }
      else if (state === "paused") { controls("playing"); speakPart(); }
    });
    controls("idle");
    section.append(listen, pause);
}
function exportLibrary(format = "json") {
  const items = cards.filter((card, index) => saved.has(index) || notes.has(card.key) || [...groups.values()].some(keys => keys.includes(card.key)))
    .map(card => ({key:card.key, title:card.title, source:card.source, idea:card.body, note:notes.get(card.key) || "", saved:saved.has(cards.indexOf(card))}));
  const groupNames = item => [...groups].filter(([,keys]) => keys.includes(item.key)).map(([name]) => name);
  let output, mime;
  if (format === "md") {
    output = items.map(item => ["## "+item.title,item.source,item.idea,item.note && "My note: "+item.note,groupNames(item).join(", ")].filter(Boolean).join("\n\n")).join("\n\n");
    mime = "text/markdown";
  } else if (format === "csv") {
    const quote = value => {
      const text = String(value);
      const safe = /^[=+@\-\t\r]/.test(text) ? "'"+text : text;
      return '"'+safe.replaceAll('"','""')+'"';
    };
    const rows = [["Title","Source","Idea","Note","Collections"], ...items.map(item => [item.title,item.source,item.idea,item.note,groupNames(item).join(", ")])];
    output = rows.map(row => row.map(quote).join(",")).join("\r\n");
    mime = "text/csv";
  } else {
    output = JSON.stringify({version:1, items, collections:Object.fromEntries(groups)}, null, 2);
    mime = "application/json";
  }
  const url = URL.createObjectURL(new Blob([output], {type:mime}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "mindstash-library."+format;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
if (window.isSecureContext && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./offline.js").catch(() => announce("Offline reading unavailable"));
}

const groups = new Map(readList("collections", []).filter(pair => Array.isArray(pair) && typeof pair[0] === "string" && Array.isArray(pair[1])));
function changeGroup(name, keys) {
  if (keys === null) groups.delete(name);
  else groups.set(name, keys);
  writeList("collections", [...groups]);
}
function action(text, run) {
  const button = document.createElement("button");
  button.className = "button";
  button.type = "button";
  button.textContent = text;
  button.onclick = run;
  return button;
}
function collectionEditor(card) {
  const field = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = "Collections";
  field.append(legend);
  for (const [name, keys] of groups) {
    const label = document.createElement("label");
    label.className = "quiz-option";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = keys.includes(card.key);
    box.onchange = () => {
      const current = groups.get(name);
      changeGroup(name, box.checked ? [...new Set([...current, card.key])] : current.filter(key => key !== card.key));
    };
    label.append(box, name);
    field.append(label);
  }
  const input = document.createElement("input");
  input.placeholder = "New collection name";
  input.setAttribute("aria-label", input.placeholder);
  input.className = "search-field";
  input.maxLength = 80;
  field.append(input, action("Create collection", () => {
    const name = input.value.trim();
    if (!name || groups.has(name)) { input.focus(); announce("Choose a new collection name"); return; }
    changeGroup(name, [card.key]);
    field.replaceWith(collectionEditor(card));
    announce("Collection created");
  }));
  return field;
}
function renderGroups() {
  const page = screen.querySelector(".page");
  for (const [name, keys] of groups) {
    const section = document.createElement("section");
    const title = document.createElement("h2");
    title.textContent = name;
    const grid = document.createElement("div");
    grid.className = "grid";
    grid.innerHTML = cards.filter(card => keys.includes(card.key)).map(poster).join("");
    section.append(title, grid, action("Rename collection", () => {
      const updated = prompt("Collection name", name)?.trim();
      if (!updated || updated === name) return;
      if (groups.has(updated) || updated.length > 80) { announce("Choose a unique name up to 80 characters"); return; }
      groups.delete(name); changeGroup(updated, keys); renderScreen();
    }), action("Delete collection", () => {
      if (!confirm("Delete this collection? Your ideas and notes will stay available.")) return;
      changeGroup(name, null);
      renderScreen();
    }));
    page.append(section);
  }
}
function documentStore() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("mindstash-documents", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("documents", {keyPath:"id"});
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function documentOperation(mode, perform) {
  const db = await documentStore();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("documents", mode);
      const request = perform(tx.objectStore("documents"));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = tx.onerror = () => reject(tx.error || new Error("Document storage unavailable"));
    });
  } finally { db.close(); }
}
// Compare bytes before treating a fingerprint match as a duplicate. This also
// recognises documents saved by older builds under timestamp-based keys.
async function importDocument(doc) {
  const bytes = new Uint8Array(await doc.file.arrayBuffer());
  let hash = 2166136261;
  for (const byte of bytes) hash = Math.imul(hash ^ byte,16777619);
  const base = "import:"+bytes.length+":"+(hash >>> 0).toString(16);
  const existing = await documentOperation("readonly",store => store.getAll());
  async function matches(other) {
    if (!other || other.linkOnly || other.pdf !== doc.pdf || other.file.size !== bytes.length ||
        (other.sourceUrl || "") !== (doc.sourceUrl || "")) return false;
    const previous = new Uint8Array(await other.file.arrayBuffer());
    return bytes.every((byte,i) => byte === previous[i]);
  }
  for (const other of existing) if (await matches(other)) return false;
  for (let suffix = 0; ; suffix++) {
    const id = suffix ? base+"-"+suffix : base;
    try {
      await documentOperation("readwrite",store => store.add({...doc,id}));
      return true;
    } catch (error) {
      const other = await documentOperation("readonly",store => store.get(id));
      if (!other) throw error;
      if (await matches(other)) return false;
    }
  }
}
async function showDocument(doc) {
  const dialog = document.createElement("dialog");
  dialog.className = "reader";
  dialog.setAttribute("aria-label", doc.name);
  const close = action("Close document", () => dialog.close());
  const title = document.createElement("h2");
  title.textContent = doc.name;
  const body = document.createElement("div");
  body.className = "reader-body";
  body.append(close, title);
  if (doc.sourceUrl) {
    try {
      const address = new URL(doc.sourceUrl);
      if (["http:","https:"].includes(address.protocol)) {
        const link = document.createElement("a"); link.href = address.href; link.target = "_blank";
        link.rel = "noopener noreferrer"; link.textContent = "Open original article"; body.append(link);
      }
    } catch { /* Documents can be saved without a URL. */ }
  }
  let url;
  if (doc.pdf) {
    url = URL.createObjectURL(new Blob([doc.file], {type:"application/pdf"}));
    const frame = document.createElement("iframe");
    frame.title = doc.name;
    frame.src = url;
    frame.style.cssText = "width:100%;height:55vh;border:0";
    const download = document.createElement("a");
    download.href = url; download.download = doc.name; download.textContent = "Download PDF";
    body.append(frame, download);
  } else {
    const text = document.createElement("p");
    text.style.whiteSpace = "pre-wrap"; text.style.overflowWrap = "anywhere";
    text.textContent = await doc.file.text(); body.append(text);
    if (!doc.linkOnly && hasLocalBackend) body.append(askAboutDocument(text, doc.name));
  }
  dialog.append(body); document.body.append(dialog);
  dialog.addEventListener("close", () => { if (url) URL.revokeObjectURL(url); dialog.remove(); }, {once:true});
  dialog.showModal(); close.focus();
}
function recordImport(name,outcome) {
  const entry = {name:name.slice(0,180),outcome,time:new Date().toISOString()};
  writeList("import-history",[entry,...readList("import-history",[])].slice(0,20));
  const previous=document.getElementById("import-history");
  if(previous) previous.replaceWith(importHistory(previous.open));
}
function importHistory(open=false) {
  const details=document.createElement("details");details.id="import-history";details.className="reading-tools";details.open=open;
  const summary=document.createElement("summary");summary.textContent="Recent imports";details.append(summary);
  const entries=readList("import-history",[]);
  const list=document.createElement("ul");
  for(const entry of entries){
    const item=document.createElement("li");
    item.textContent=new Date(entry.time).toLocaleString()+" · "+entry.name+" · "+entry.outcome;list.append(item);
  }
  if(entries.length) details.append(list); else {const hint=document.createElement("p");hint.textContent="Completed import attempts will appear here.";details.append(hint);}
  return details;
}
async function renderDocuments() {
  const section = document.createElement("section"); section.className = "documents-panel";
  const title = document.createElement("h2"); title.textContent = "My documents";
  const label = document.createElement("label"); label.textContent = "Import a PDF, Markdown or text file (up to 10 MB)";
  const input = document.createElement("input"); input.type = "file"; input.accept = ".pdf,.md,.txt";
  label.className = "document-import"; label.append(input); section.append(title, label, pasteArticle(), importArticleUrl(), importHistory()); screen.querySelector(".page").append(section);
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    const pdf = /\.pdf$/i.test(file.name);
    if (!/\.(pdf|md|txt)$/i.test(file.name) || !file.size || file.size > 10000000 ||
        (pdf && !(await file.slice(0,5).text()).startsWith("%PDF-"))) {
      recordImport(file.name,"Unsupported file or invalid size");
      input.value = ""; announce("Choose a valid PDF, Markdown or text file up to 10 MB"); return;
    }
    try {
      input.disabled = true;
      announce("Importing document…");
      let pages = [];
      if (pdf) {
        input.disabled = true;
        try { pages = await extractPdf(file); } catch { /* Keep the original available in the reader. */ }
      }
      const added = await importDocument({name:file.name,file,pdf,pages});
      recordImport(file.name,!added ? "Already in library" : pdf && !pages.length ? "Saved without searchable text" : "Imported");
      if (section.isConnected) renderScreen(); announce(!added ? "This document is already in your library." : pdf && !pages.length ? "PDF saved. Searchable text unavailable." : "Document imported");
    } catch { recordImport(file.name,"Could not save"); input.disabled = false; input.value = ""; announce("Could not save document. Check browser storage."); }
  };
  try {
    const docs = await documentOperation("readonly", store => store.getAll());
    const search = document.createElement("input");
    search.type = "search"; search.className = "search-field"; search.placeholder = "Find a document by title";
    search.setAttribute("aria-label", search.placeholder);
    if (docs.some(doc => !doc.pdf || doc.pages?.length)) {
      section.append(librarySearch(docs));
      if (hasLocalBackend) section.append(dailyIdeas(docs));
    }
    if (docs.length > 3) section.append(search);
    const rows = [];
    search.oninput = () => { for (const [name,row] of rows) row.hidden = !name.toLowerCase().includes(search.value.trim().toLowerCase()); };
    for (const doc of docs) {
      const row = document.createElement("p");
      row.append(action(doc.name, () => showDocument(doc)), action("Remove", async () => {
        if (!confirm("Remove this document from MindStash?")) return;
        try { await documentOperation("readwrite", store => store.delete(doc.id)); row.remove(); }
        catch { announce("Could not remove document"); }
      }));
      rows.push([doc.name,row]); section.append(row);
    }
  } catch { announce("Document storage unavailable"); }
}
function dayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
const readingDays = new Set(readList("reading-days", []));
function recordDay() {
  const today = dayKey();
  if (!readingDays.has(today)) { readingDays.add(today); writeList("reading-days", [...readingDays]); refreshStreakButton(); streakMotion(document.getElementById("streak-shortcut")); announce("Today’s reading streak earned"); }
}
function currentStreak() {
  const cursor = new Date();
  if (!readingDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate()-1);
  let days = 0;
  while (readingDays.has(dayKey(cursor))) { days++; cursor.setDate(cursor.getDate()-1); }
  return days;
}
const reviews = new Map(readList("reviews", []).filter(pair => Array.isArray(pair) && pair.length === 2));
function renderDue() {
  const panel = document.createElement("section");
  const title = document.createElement("h2"); title.textContent = "Review saved ideas";
  panel.append(title); screen.querySelector(".page").append(panel);
  const due = cards.filter((card,index) => saved.has(index) && (!reviews.has(card.key) || reviews.get(card.key).due <= dayKey()));
  const card = due[0];
  const prompt = document.createElement("p");
  panel.append(prompt);
  if (!card) { prompt.textContent = saved.size ? "You’re caught up for today." : "Save an idea to review it here."; return; }
  prompt.textContent = "What do you remember about “"+card.title+"”?";
  const reveal = action("Show takeaway", () => {
    reveal.remove(); const answer = document.createElement("p"); answer.textContent = card.take; panel.append(answer);
    function rate(remembered) {
      if (!window.FSRS) { announce("Review scheduling is unavailable. Refresh and try again."); return; }
      const now = new Date();
      const previous = reviews.get(card.key)?.memory || FSRS.createEmptyCard(now);
      const scheduler = FSRS.fsrs({enable_short_term:false,enable_fuzz:false});
      const rating = remembered ? FSRS.Rating.Good : FSRS.Rating.Again;
      const memory = scheduler.next(previous,now,rating).card;
      reviews.set(card.key,{due:dayKey(memory.due),interval:memory.scheduled_days,memory});
      writeList("reviews",[...reviews]); renderScreen();
    }
    panel.append(action("Practice again", () => rate(false)),action("Remembered", () => rate(true)));
  });
  panel.append(reveal);
}
function askAboutDocument(textNode, sourceName) {
  const section = document.createElement("section");
  const heading = document.createElement("h3"); heading.textContent = "Ask about this passage";
  const source = document.createElement("textarea"); source.className = "search-field"; source.rows = 3;
  source.setAttribute("aria-label","Passage to search"); source.maxLength = 6000; source.value = textNode.textContent.slice(0,6000);
  const question = document.createElement("input"); question.className = "search-field"; question.placeholder = "Your question"; question.maxLength = 400;
  question.setAttribute("aria-label","Your question");
  const result = document.createElement("p"); result.setAttribute("role","status");
  let verified = null;
  const save = action("Save passage to Library", async () => {
    try {
      if (!verified) return;
      const {name, content} = verified;
      const card = addPassageCard(name, content, sourceName);
      if (!card) { result.textContent = "Could not save idea. Check browser storage."; return; }
      save.disabled = true; save.textContent = "Saved to Library";
      if (tab === "Library") renderScreen();
    } catch { result.textContent = "Could not save passage"; }
  });
  save.hidden = true;
  const ask = action("Find supporting passage", async () => {
    save.hidden = true; verified = null;
    const asked = question.value.trim();
    if (!question.value.trim() || !source.value.trim()) { result.textContent = "Enter a question and a passage."; return; }
    ask.disabled = true; result.textContent = "Searching with the laptop model…";
    try {
      const response = await fetch("/api/answer",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:question.value,source:source.value})});
      const data = await response.json();
      verified = data.evidence ? {name:asked.slice(0,100),content:data.evidence} : null;
      save.hidden = !verified; save.disabled = false; save.textContent = "Save passage to Library";
      result.textContent = data.error || data.evidence || "No supporting passage found.";
    } catch { result.textContent = "Connect to the local MindStash server and try again."; }
    finally { ask.disabled = false; }
  });
  const drafts = document.createElement("div");
  const generate = async task => {
    if (!source.value.trim()) return;
    createIdea.disabled = createQuiz.disabled = true;
    drafts.textContent = "Preparing from this passage…";
    try {
      const res = await fetch("/api/answer",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({task,question:"Use this source",source:source.value})});
      const draft = await res.json();
      if (!draft.evidence) { drafts.textContent = draft.error || "Could not find a supported result."; return; }
      drafts.replaceChildren();
      const title = document.createElement("h4"); title.textContent = draft.title || draft.question;
      const evidence = document.createElement("blockquote"); evidence.textContent = draft.evidence;
      if (task === "idea") {
        drafts.append(title,evidence,action("Keep this idea", () => {
          if (!addPassageCard(draft.title,draft.evidence,sourceName)) { announce("Could not save idea"); return; }
          drafts.textContent = "Idea saved"; if (tab==="Library") renderScreen();
        }));
      } else {
        const disclosure = document.createElement("details");
        const reveal = document.createElement("summary"); reveal.textContent = "Reveal answer";
        const answer = document.createElement("p"); answer.textContent = draft.answer;
        const context = document.createElement("p"); context.textContent="Supporting passage · "+sourceName;
        const offset=draft.evidence.indexOf(draft.answer);
        if(offset>=0){
          const highlight=document.createElement("mark");highlight.textContent=draft.answer;
          evidence.replaceChildren(draft.evidence.slice(0,offset),highlight,draft.evidence.slice(offset+draft.answer.length));
        }
        disclosure.append(reveal,answer,context,evidence);
        drafts.append(title,disclosure);
      }
    } catch { drafts.textContent = "The local model is unavailable."; }
    finally { createIdea.disabled = createQuiz.disabled = false; }
  };
  const createIdea = action("Generate idea", () => generate("idea"));
  const createQuiz = action("Quiz me", () => generate("quiz"));
  section.className = "document-tool";
  section.append(heading, source, question, ask, result, save, createIdea, createQuiz, drafts);
  return section;
}
function rankPassages(documents, query) {
  const terms = [...new Set(query.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])];
  if (!terms.length) return [];
  const matches = [];
  for (const doc of documents) {
    const paragraphs = doc.text.match(/[^\n]{1,850}/g) || [];
    paragraphs.forEach((passage, index) => {
      const words = new Set(passage.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
      const score = terms.reduce((n, term) => n + Number(words.has(term)), 0);
      if (!score) return;
      matches.push({name:doc.name, passage, index, score});
      matches.sort((a,b) => b.score-a.score || a.index-b.index);
      matches.splice(5);
    });
  }
  return matches.sort((a,b) => b.score-a.score || a.name.localeCompare(b.name) || a.index-b.index).slice(0,5);
}
function librarySearch(docs) {
  const panel = document.createElement("section"); panel.className = "document-tool";
  const heading = document.createElement("h3"); heading.textContent = "Search document text";
  const input = document.createElement("input"); input.className = "search-field"; input.type = "search";
  input.placeholder = "Question or keywords to find in your documents"; input.setAttribute("aria-label",input.placeholder);
  const results = document.createElement("div"); results.setAttribute("aria-live","polite");
  const search = action("Search passages", async () => {
    if (!input.value.trim()) { input.focus(); return; }
    const query = input.value;
    search.disabled = true;
    try {
      const top = [];
      for (const doc of docs) {
        if(doc.linkOnly) continue;
        const sources = doc.pdf ? (doc.pages || []).map(p => ({name:doc.name+" · page "+p.pageNo,text:p.text})) : [{name:doc.name,text:await doc.file.text()}];
        top.push(...rankPassages(sources, query));
        top.sort((a,b) => b.score-a.score);
        top.splice(5);
      }
      results.replaceChildren();
      for (const item of top.sort((a,b)=>b.score-a.score).slice(0,5)) {
        const details = document.createElement("details");
        const summary = document.createElement("summary"); summary.textContent = item.name+" · passage "+(item.index+1);
        const passage = document.createElement("p"); passage.textContent = item.passage;
        details.append(summary, passage, action("Save as idea", () => {
          const title = item.passage.slice(0,80);
          if (!addPassageCard(title,item.passage,item.name)) { announce("Could not save idea"); return; }
          renderScreen(); announce("Idea saved to Library");
        }));
        if (hasLocalBackend) details.append(askAboutDocument(passage,item.name));
        results.append(details);
      }
      if (!results.childElementCount) results.textContent = "No matching passages.";
      else if (hasLocalBackend) {
        const response = document.createElement("p"); response.setAttribute("role","status");
        const history=document.createElement("ol");history.setAttribute("aria-label","Questions about these sources");
        const follow=document.createElement("input");follow.className="search-field";follow.maxLength=260;
        follow.setAttribute("aria-label","Follow-up question");follow.placeholder="Ask about these passages";follow.hidden=true;
        let previous="";
        async function answerQuestion(question) {
          if(!question.trim()) {follow.focus();return;}
          ask.disabled=send.disabled=true;response.textContent="Checking the matching passages…";
          try {
            const citations=top.slice(0,5);
            const prompt=previous ? "Previous question: "+previous.slice(0,85)+"\nFollow-up: "+question.slice(0,260) : question.slice(0,400);
            const res=await fetch("/api/answer",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({source:citations.map(c=>c.passage).join("\n\n"),question:prompt})});
            const answer=await res.json();if(!res.ok) throw Error(answer.error || "Local model unavailable.");
            const match=typeof answer.evidence==="string" && answer.evidence.trim() && citations.find(c=>c.passage.includes(answer.evidence));
            const turn=document.createElement("li"), asked=document.createElement("strong"), reply=document.createElement("p");
            asked.textContent=question;reply.textContent=match ? answer.evidence+" — "+match.name+" · passage "+(match.index+1) : "No supporting passage found.";
            turn.append(asked,reply);history.append(turn);previous=question;follow.value="";
            response.textContent="";ask.hidden=true;follow.hidden=send.hidden=false;follow.focus();
          } catch(error) {response.textContent=error.message || "Local model unavailable.";}
          finally {ask.disabled=send.disabled=false;}
        }
        const ask=action("Answer from these sources",()=>answerQuestion(query));
        const send=action("Ask follow-up",()=>answerQuestion(follow.value.trim()));send.hidden=true;
        follow.onkeydown=event=>{if(event.key==="Enter" && !send.disabled) send.click();};
        results.prepend(ask,history,follow,send,response);
      }
    } catch { results.textContent = "Could not read a document."; }
    finally { search.disabled = false; }
  });
  input.onkeydown = event => { if (event.key === "Enter" && !search.disabled) search.click(); };
  panel.append(heading,input,search,results);
  return panel;
}
async function limitedResponseText(response,limit) {
  const reader = response.body.getReader(), chunks = [];
  let size = 0;
  while (true) {
    const {done,value} = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit) {await reader.cancel();throw Error("The source exceeds the download size limit.");}
    chunks.push(value);
  }
  return new Blob(chunks).text();
}
function importArticleUrl() {
  const details = document.createElement("details"), summary = document.createElement("summary");
  summary.textContent = "Import article from URL";
  details.className = "reading-tools";
  const input = document.createElement("input");
  input.type = "url"; input.className = "search-field"; input.placeholder = "https://…";
  input.setAttribute("aria-label","Public article URL");
  const status = document.createElement("p"); status.setAttribute("role","status");
  const submit = action("Import article", async () => {
    let url;
    try {
      url = new URL(input.value.trim());
      if (url.protocol !== "https:" || url.username || url.password) throw Error();
      url.hash = "";
    } catch {status.textContent = "Enter an HTTPS article URL without login details.";input.focus();return;}
    submit.disabled = true;
    const abort = new AbortController(), timer = setTimeout(()=>abort.abort(),15000);
    try {
      status.textContent = "Downloading article…";
      const response = await fetch(url,{credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal:abort.signal});
      if (!response.ok || !response.body) throw Error("This source could not be downloaded.");
      const type = response.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
      if (!["text/html","text/plain","text/markdown"].includes(type)) throw Error("Choose an HTML, plain text or Markdown article.");
      let text = await limitedResponseText(response,1000000), title = url.pathname.split("/").filter(Boolean).at(-1) || url.hostname;
      if (type === "text/html") {
        // Template content stays inert, including images and embedded frames.
        const template = document.createElement("template"); template.innerHTML = text;
        const root = template.content;
        title = root.querySelector("h1")?.textContent.trim() || root.querySelector("title")?.textContent.trim() || title;
        root.querySelectorAll("script,style,nav,footer,header,noscript,form,iframe,template,svg").forEach(el=>el.remove());
        const article = root.querySelector("article,main") || root;
        text = [...article.querySelectorAll("p,h2,h3,li,blockquote")].filter(el=>!el.querySelector("p,li,blockquote")).map(el=>el.textContent.trim()).filter(Boolean).join("\n\n");
      }
      if (!text.trim()) throw Error("No readable article text was found.");
      title = title.slice(0,180);
      const file = new File([text.trim()+"\n\nSource: "+url.href],title,{type:"text/plain"});
      const added = await importDocument({name:title,file,pdf:false,sourceUrl:url.href});
      recordImport(title,added?"Imported":"Already in library");
      if (details.isConnected) renderScreen();
      announce(added ? "Article imported from "+url.hostname : "This article is already in your library.");
    } catch (error) {
      status.textContent = error.name === "TypeError" ? "The source is offline or restricts browser imports. You can paste an authorized passage under Add article text." : error.name === "AbortError" ? "Download timed out. Try again." : error.message;
      recordImport(url.hostname,status.textContent);
    } finally {clearTimeout(timer); submit.disabled = false;}
  });
  details.append(summary,input,submit,status); return details;
}
function pasteArticle() {
  const details = document.createElement("details");
  const summary = document.createElement("summary"); summary.textContent = "Add article text";
  const name = document.createElement("input"); name.placeholder = "Article title"; name.maxLength = 180;
  const source = document.createElement("input"); source.placeholder = "Source URL (optional)"; source.type = "url";
  const body = document.createElement("textarea"); body.placeholder = "Paste the article passage"; body.rows = 6; body.maxLength = 100000;
  for (const field of [name,source,body]) { field.className = "search-field"; field.setAttribute("aria-label",field.placeholder); }
  const submit = action("Save article", async () => {
    if (!name.value.trim() || !body.value.trim()) { announce("Enter a title and passage."); return; }
    let url;
    if (source.value.trim()) {
      try { url = new URL(source.value); if (!["https:","http:"].includes(url.protocol)) throw Error(); }
      catch { announce("Enter an HTTP or HTTPS source URL."); source.focus(); return; }
    }
    const title = name.value.trim(), text = body.value.trim()+(url ? "\n\nSource: "+url.href : "");
    const file = new File([text],title,{type:"text/plain"});
    submit.disabled = true;
    try {
      const added = await importDocument({name:title,file,pdf:false,sourceUrl:url?.href});
      recordImport(title,added?"Imported":"Already in library");
      if (details.isConnected) renderScreen(); announce(added ? "Article saved" : "This article is already in your library.");
    } catch { recordImport(title,"Could not save"); announce("Could not save article"); submit.disabled = false; }
  });
  details.className = "reading-tools"; details.append(summary,name,source,body,submit);
  return details;
}
async function extractPdf(file) {
  const pdfjs = await import("./vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.mjs",document.baseURI).href;
  const loading = pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false, useSystemFonts:false});
  loading.onPassword = () => loading.destroy();
  const pdf = await loading.promise;
  const pages = [];
  let remaining = 200000;
  try {
    for (let pageNo = 1; pageNo <= Math.min(pdf.numPages,100) && remaining > 0; pageNo++) {
      const page = await pdf.getPage(pageNo);
      const content = await page.getTextContent();
      const text = content.items.map(item => item.str || "").join(" ").trim().slice(0,remaining);
      remaining -= text.length;
      if (text) pages.push({pageNo,text});
      page.cleanup();
    }
    return pages;
  } finally { await loading.destroy(); }
}

function addPassageCard(title, passage, sourceName) {
  let card = personalCards.find(item => item.body === passage && item.source === sourceName);
  if (!card) {
    const key = "personal-"+Date.now()+"-"+Math.random().toString(36).slice(2);
    card = {key,title,source:sourceName,topic:"My reading",body:passage,take:"Recall the passage in your own words.",art:personalCards.length%8};
    try { localStorage.setItem("mindstash.v1.personal-cards",JSON.stringify([...personalCards,card])); }
    catch { return null; }
    personalCards.push(card);
    cards.push(card);
  }
  if (!topicNames.includes("My reading")) {
    topicNames.push("My reading"); interests.add("My reading"); writeList("topics",[...interests]);
  }
  saved.add(cards.indexOf(card));storeCards("saved",saved);
  return card;
}
function backupControls() {
  const panel = document.createElement("details"); panel.className = "reading-tools";
  const label = document.createElement("summary"); label.textContent = "Back up or restore";
  const coreFields = ["saved","seen","topics","theme","notes","collections","reading-days","reviews","personal-cards"];
  const bookFields = books.map(book => book.id+"-lessons");
  const extraFields = ["last-read","recent-reading","less-like-this","ignored-topics","reminder-time",...bookFields];
  const fields = [...coreFields,...extraFields,"series-finished"];
  const capture = () => Object.fromEntries(fields.map(key => [key,readList(key, key === "topics" ? [...interests] : [])]));
  const make = action("Download reading backup", () => {
    const state = capture();
    const url = URL.createObjectURL(new Blob([JSON.stringify({format:"mindstash-reading-v2",state})], {type:"application/json"}));
    const link = document.createElement("a"); link.download = "mindstash-reading-backup.json"; link.href = url; link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  });
  const note = document.createElement("p"); note.textContent = "Includes ideas, notes, collections, preferences and review progress. Use the document backup below for imported files.";
  const restoreLabel = document.createElement("label"); restoreLabel.textContent = "Restore reading backup";
  const input = document.createElement("input"); input.type = "file"; input.accept = ".json"; restoreLabel.append(input);
  function restoreReading(backup) {
      const state = backup.state;
      if (!["mindstash-reading-v1","mindstash-reading-v2"].includes(backup.format) || !state) throw Error();
      const restoreFields = backup.format === "mindstash-reading-v1" ? coreFields : fields.filter(key=>key !== "series-finished" || key in state);
      if (!restoreFields.every(key => Array.isArray(state[key]))) throw Error();
      const strings = list => list.every(x => typeof x === "string");
      if (!["saved","seen","topics","theme","reading-days"].every(key=>strings(state[key])) ||
          !state.notes.every(x=>Array.isArray(x)&&x.length===2&&strings(x)) ||
          !state.collections.every(x=>Array.isArray(x)&&typeof x[0]==="string"&&Array.isArray(x[1])&&strings(x[1])) ||
          !state.reviews.every(x=>Array.isArray(x)&&typeof x[0]==="string"&&typeof x[1]?.due==="string"&&Number.isInteger(x[1].interval)) ||
          !state["personal-cards"].every(x=>x && typeof x.key==="string" && x.key.startsWith("personal-") && ["title","topic","body","source","take"].every(k=>typeof x[k]==="string") && Number.isInteger(x.art)&&x.art>=0&&x.art<=7)) throw Error();
      if (backup.format === "mindstash-reading-v2") {
        if ((state["series-finished"] && !strings(state["series-finished"])) || !["last-read","less-like-this","ignored-topics","reminder-time"].every(key=>strings(state[key])) ||
            !state["recent-reading"].every(entry=>entry && ["key","topic","date"].every(key=>typeof entry[key]==="string")) ||
            !books.every(book=>state[book.id+"-lessons"].every(i=>Number.isInteger(i)&&i>=0&&i<book.lessons.length))) throw Error();
      }
      if (!confirm("Replace your current reading progress, notes and ideas with this backup?")) return;
      const previous = new Map();
      try {
        for (const key of restoreFields) {
          const name = "mindstash.v1."+key; previous.set(name,localStorage.getItem(name));
          localStorage.setItem(name,JSON.stringify(state[key]));
        }
      } catch (error) {
        for (const name of previous.keys()) localStorage.removeItem(name);
        for (const [name,value] of previous) if (value !== null) localStorage.setItem(name,value);
        throw error;
      }
      location.reload();
  }
  input.onchange = async () => {
    try {
      const file=input.files[0]; if (!file) return;
      if (file.size>6000000) throw Error();
      restoreReading(JSON.parse(await file.text()));
    } catch { announce("Could not restore this file. Choose a MindStash reading backup."); }
    finally { input.value = ""; }
  };
  panel.append(label,note,make,restoreLabel,documentBackupControls());
  if (window.isSecureContext && navigator.storage?.getDirectory && navigator.locks) {
    const info=document.createElement("p");info.setAttribute("role","status");
    const run=async type=>{
      saveDevice.disabled=restoreDevice.disabled=true;
      try {
        const result=await navigator.locks.request("mindstash-device-checkpoint",()=>new Promise((resolve,reject)=>{
          const worker=new Worker("./device-db.mjs",{type:"module"});
          worker.onmessage=event=>event.data.error?reject(Error(event.data.error)):resolve(event.data.result);
          worker.onerror=()=>{worker.terminate();reject(Error("Device database unavailable."));};
          worker.postMessage(type==="save"?{type,state:capture()}:{type});
        }));
        if(type==="read") restoreReading({format:"mindstash-reading-v2",state:result.state});
        else info.textContent="Reading checkpoint saved on this device.";
      } catch(error){info.textContent=error.message;}
      finally{saveDevice.disabled=restoreDevice.disabled=false;}
    };
    const saveDevice=action("Save device reading checkpoint",()=>run("save"));
    const restoreDevice=action("Restore device reading checkpoint",()=>run("read"));
    panel.append(saveDevice,restoreDevice,info);
  }
  return panel;
}

function themeChoice() {
  const label = document.createElement("label"); label.textContent = "Appearance ";
  const select = document.createElement("select");
  for (const value of ["dark","light","system"]) select.add(new Option(value[0].toUpperCase()+value.slice(1),value));
  select.value = theme;
  select.onchange = () => {
    theme = select.value; writeList("theme",[theme]); applyPreferredTheme();
  };
  label.append(select);
  return label;
}
function applyPreferredTheme() {
  document.body.classList.toggle("light",theme === "light" || (theme === "system" && matchMedia("(prefers-color-scheme: light)").matches));
  updateThemeButton();
}
matchMedia("(prefers-color-scheme: light)").addEventListener("change",applyPreferredTheme);
function discoverPanel() {
  const section = document.createElement("section");
  const title = document.createElement("h2"); title.textContent = "Discover articles";
  const output = document.createElement("div"); output.setAttribute("aria-live","polite");
  const address = document.createElement("input");address.type="url";address.className="search-field";
  address.placeholder="https://…";address.setAttribute("aria-label","Public RSS or Atom feed URL");
  async function showFeed(nasa) {
    load.disabled=custom.disabled=true;
    output.textContent="Checking the feed…";
    try {
      const url = nasa ? new URL("/api/discover/nasa",location.href) : new URL(address.value.trim());
      if (!nasa && (url.protocol!=="https:" || url.username || url.password)) throw Error("Enter a public HTTPS feed URL.");
      const response=await fetch(url,{redirect:"error",credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(12000)});
      if (!response.ok || !response.body) throw Error("Feed unavailable.");
      const xml=new DOMParser().parseFromString(await limitedResponseText(response,2000000),"application/xml");
      if (xml.querySelector("parsererror") || !["rss","feed","rdf"].includes(xml.documentElement.localName.toLowerCase())) throw Error("Choose a valid RSS or Atom feed.");
      const list=document.createElement("ul"), seen=new Set();
      for (const item of xml.querySelectorAll("item,entry")) {
        const title=item.querySelector("title")?.textContent.trim();
        const linkNode=item.querySelector('link[rel="alternate"],link:not([rel])');
        const href=linkNode?.getAttribute("href") || linkNode?.textContent.trim();
        if (!title || !href) continue;
        let target;try {target=new URL(href,nasa?"https://www.nasa.gov/":url);} catch {continue;}
        if (target.protocol!=="https:" || target.username || target.password ||
            (nasa && !["nasa.gov","www.nasa.gov"].includes(target.hostname))) continue;
        target.hash="";
        if(seen.has(target.href)) continue;seen.add(target.href);
        const row=document.createElement("li"),link=document.createElement("a");
        link.href=target.href;link.textContent=title;link.target="_blank";link.rel="noopener noreferrer";
        const save=action("Save source",async()=>{
          save.disabled=true;
          try {
            const file=new File([title+"\n\nSource: "+target.href],title,{type:"text/plain"});
            await documentOperation("readwrite",store=>store.put({id:target.href,name:title,file,pdf:false,sourceUrl:target.href,linkOnly:true}));
            save.textContent="Saved";announce("Source saved to Library");
          } catch {save.disabled=false;announce("Could not save source");}
        });
        row.append(link,save);list.append(row);
        if(list.childElementCount===10) break;
      }
      output.replaceChildren(list);if(!list.childElementCount) output.textContent="No HTTPS articles found in this feed.";
    } catch(error) {output.textContent=error.name==="TypeError"?"Could not read this feed. Check its URL, browser permissions and connection.":error.message;}
    finally {load.disabled=custom.disabled=false;}
  }
  const custom=action("Read feed",()=>showFeed(false));
  const load=action("Find NASA news releases",()=>showFeed(true));
  section.append(title,address,custom);
  if (!document.documentElement.hasAttribute("data-static")) section.append(load);
  section.append(output);return section;
}
let batchActive = false;
function dailyIdeas(docs) {
  const panel = document.createElement("section"), heading = document.createElement("h3");
  panel.className = "document-tool"; heading.textContent = "Daily ideas";
  const status = document.createElement("p"); status.setAttribute("role","status");
  let stop = false;
  const cancel = action("Stop after this idea", () => {stop = true; cancel.disabled = true;});
  cancel.hidden = true;
  const start = action("Generate up to 10 ideas", async () => {
    if (batchActive) { status.textContent = "A generation run is in progress."; return; }
    batchActive = true; start.disabled = true; stop = false; cancel.hidden = false; cancel.disabled = false;
    let savedCount = 0, tried = 0;
    try {
      const candidates = [];
      for (const doc of docs) {
        if (candidates.length === 10) break;
        if (doc.linkOnly) continue;
        const sources = doc.pdf ? (doc.pages || []).map(p=>({source:doc.name+" · page "+p.pageNo,text:p.text})) : [{source:doc.name,text:await doc.file.text()}];
        for (const entry of sources) {
          if (personalCards.some(c=>c.source === entry.source) || entry.text.trim().length < 40) continue;
          candidates.push(entry);
          if (candidates.length === 10) break;
        }
      }
      for (const entry of candidates) {
        if (stop || !panel.isConnected) break;
        status.textContent = "Reading "+(++tried)+" of "+candidates.length+"…";
        const res = await fetch("/api/answer",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({task:"idea",question:"Use this source",source:entry.text.slice(0,6000)})});
        const result = await res.json();
        if (!res.ok) throw Error(result.error || "Model unavailable");
        if (result.evidence && addPassageCard(result.title,result.evidence,entry.source)) savedCount++;
      }
      status.textContent = savedCount+" ideas saved from "+tried+" passages.";
      if (!candidates.length) status.textContent = "Add another source of at least 40 characters to generate a new idea.";
    } catch(error) {status.textContent = savedCount+" saved. "+error.message;}
    finally {batchActive = false; start.disabled = false; cancel.hidden = true;}
  });
  panel.append(heading,start,cancel,status);
  return panel;
}
function suggestedTopics() {
  const ignored = new Set(readList("ignored-topics",[]));
  const rules = [
    ["Space",/\b(space|orbit|astronomy|telescope|lunar|astronaut|planet)\b/i],
    ["Learning",/\b(learn|learning|study|studying|recall|memory|teaching)\b/i],
    ["Technology",/\b(technology|software|computing|algorithm|system)\b/i],
    ["Nature",/\b(nature|plant|tree|forest|orchid|ecology|species)\b/i],
    ["Science",/\b(experiment|scientific|science|trial|research)\b/i]
  ];
  const section = document.createElement("section");
  const heading = document.createElement("h2"); heading.textContent = "Suggested topics";
  for (const [name,match] of rules) {
    if (ignored.has(name)) continue;
    const matches = personalCards.filter(card => card.topic === "My reading" && match.test(card.title+" "+card.body));
    if (!matches.length) continue;
    if (!section.children.length) section.append(heading);
    const row = document.createElement("p");
    row.append(name+" · "+matches.length+" matching "+(matches.length===1?"idea ":"ideas "),action("Apply "+name, () => {
      for (const card of matches) card.topic = name;
      writeList("personal-cards",personalCards);
      if (!topicNames.includes(name)) topicNames.push(name);
      interests.add(name); writeList("topics",[...interests]);renderScreen();
    }),action("Dismiss "+name, () => {
      ignored.add(name);writeList("ignored-topics",[...ignored]);row.remove();
      if (section.children.length===1) section.remove();
    }));
    section.append(row);
  }
  return section;
}
function documentBackupControls() {
  const section = document.createElement("section");
  const status = document.createElement("p"); status.setAttribute("role","status");
  const limit = 30 * 1024 * 1024;
  const download = action("Download document backup",async () => {
    download.disabled = true;
    try {
      const docs = await documentOperation("readonly",store=>store.getAll());
      if (docs.reduce((sum,doc)=>sum+doc.file.size,0)>limit) throw Error("Keep original files separately for libraries larger than 30 MB.");
      const records = [];
      for (const doc of docs) {
        const encoded = await new Promise((resolve,reject)=>{
          const reader = new FileReader(); reader.onload = () => resolve(reader.result.split(",")[1]); reader.onerror = reject;
          reader.readAsDataURL(doc.file);
        });
        records.push({id:doc.id,name:doc.name,pdf:doc.pdf,sourceUrl:doc.sourceUrl,linkOnly:doc.linkOnly,encoded});
      }
      const url = URL.createObjectURL(new Blob([JSON.stringify({format:"mindstash-documents-v1",records})],{type:"application/json"}));
      const link = document.createElement("a"); link.href = url; link.download = "mindstash-documents.json"; link.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      status.textContent = records.length+" documents exported.";
    } catch(error) { status.textContent = error.message || "Could not export documents."; }
    finally { download.disabled = false; }
  });
  const label = document.createElement("label");label.textContent = "Restore missing documents";
  const input = document.createElement("input");input.type = "file";input.accept = ".json";label.append(input);
  input.onchange = async () => {
    input.disabled = true;
    try {
      const backup = input.files[0]; if (!backup) return;
      if (backup.size > limit*1.5) throw Error("This backup exceeds the supported size.");
      const data = JSON.parse(await backup.text());
      if (data.format !== "mindstash-documents-v1" || !Array.isArray(data.records) || data.records.length > 10000) throw Error("Choose a MindStash document backup.");
      const existing = new Set(await documentOperation("readonly",store=>store.getAllKeys()));
      const docs = [];
      for (const item of data.records) {
        if (!item || typeof item.id !== "string" || typeof item.name !== "string" || typeof item.encoded !== "string" || typeof item.pdf !== "boolean") throw Error("Invalid document record.");
        if (existing.has(item.id)) continue;
        const bytes = Uint8Array.from(atob(item.encoded),c=>c.charCodeAt(0));
        if (bytes.length>10000000 || !bytes.length) throw Error("Invalid file size.");
        const file = new File([bytes],item.name,{type:item.pdf?"application/pdf":"text/plain"});
        if (item.pdf && !(await file.slice(0,5).text()).startsWith("%PDF-")) throw Error("Invalid PDF.");
        let pages = [];
        if (item.pdf) { try {pages=await extractPdf(file);} catch {} }
        docs.push({id:item.id,name:item.name,file,pdf:item.pdf,sourceUrl:typeof item.sourceUrl==="string"?item.sourceUrl:undefined,linkOnly:item.linkOnly===true,pages});
        existing.add(item.id);
      }
      if (docs.length) await documentOperation("readwrite",store => docs.map(doc=>store.add(doc)).at(-1));
      status.textContent = docs.length+" missing documents restored.";
    } catch(error) {status.textContent = error.message || "Could not restore document backup.";}
    finally {input.value="";input.disabled=false;}
  };
  section.append(download,label,status);return section;
}
function streakPanel() {
  const section = document.createElement("section");
  section.className = "streak-panel";
  const days = currentStreak();
  const counted = readingDays.has(dayKey());
  const title = document.createElement("h2");
  title.textContent = days ? days+" day"+(days===1?"":"s")+" in a row" : "Start your reading streak";
  const hint = document.createElement("p");
  hint.textContent = counted ? "Today counts. Come back tomorrow to keep going." : "Open one idea today to "+(days?"keep your streak going.":"start your streak.");
  const week = document.createElement("ol");
  week.className = "streak-week";
  const detail = document.createElement("p"); detail.setAttribute("role","status");
  for (let ago=6; ago>=0; ago--) {
    const date = new Date(); date.setDate(date.getDate()-ago);
    const read = readingDays.has(dayKey(date));
    const name = date.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"});
    const description = name+" · "+(read?"Reading recorded":"No reading recorded");
    const button = action(date.toLocaleDateString(undefined,{weekday:"short"})+" "+(read?"🔥":"○"),() => {
      detail.textContent = description;
      streakMotion(button.querySelector(".streak-symbol"));
      streakMotion(section.querySelector(".streak-emblem"));
      for (const item of week.querySelectorAll("button")) item.setAttribute("aria-pressed",String(item===button));
    });
    const symbol = document.createElement("span");
    symbol.className = "streak-symbol"; symbol.textContent = read ? "🔥" : "·";
    const weekday = document.createElement("span"); weekday.textContent = date.toLocaleDateString(undefined,{weekday:"narrow"});
    button.replaceChildren(symbol, weekday);
    button.dataset.read = String(read);
    if (!ago) button.setAttribute("aria-current","date");
    button.setAttribute("aria-label",description);button.setAttribute("aria-pressed","false");
    const item = document.createElement("li");item.append(button);week.append(item);
  }
  const emblem = document.createElement("span");
  emblem.className = "streak-emblem"; emblem.setAttribute("aria-hidden","true");
  emblem.textContent = days ? "🔥" : "🌱";
  section.append(emblem,title,hint,week,detail);
  if (!counted) section.append(action("Read an idea",()=>openReader(cards.indexOf(activeCards()[0] || cards[0]),true)));
  return section;
}
function streakMotion(node) {
  if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  node.getAnimations().forEach(animation=>animation.cancel());
  node.animate([{transform:"scale(1)"},{transform:"translateY(-5px) rotate(-9deg) scale(1.15)",offset:.4},{transform:"scale(1)"}],{duration:390,easing:"ease-out"});
}
function refreshStreakButton() {
  const button = document.getElementById("streak-shortcut");
  const days = currentStreak();
  button.textContent = (days?"🔥":"🌱")+" "+days;
  button.setAttribute("aria-label","Reading streak, "+days+" days. View activity");
}
const streakButton = document.getElementById("streak-shortcut");
streakButton.onclick = () => {setTab("You");screen.querySelector(".streak-panel").scrollIntoView({block:"nearest"});};
refreshStreakButton();
window.addEventListener("focus",refreshStreakButton);
if (location.hash === "#streak") streakButton.click();
function rememberTopic(card, source) {
  const history = readList("recent-reading",[]).filter(entry=>entry?.key!==card.key);
  history.unshift({key:card.key,topic:card.topic,date:dayKey(),source});
  writeList("recent-reading",history.slice(0,30));
}
const journalFeeds = [
  {topic:"Psychology",journal:"Psychological Science",issn:"0956-7976"},
  {topic:"Technology",journal:"Communications of the ACM",issn:"0001-0782"}
];
function favoriteTopics(date) {
  const history = readList("recent-reading",[]).filter(entry => entry && (entry.source !== "book" || entry.date < date)).slice(0,14);
  const weight = topic => history.reduce((sum,entry,i)=>sum+(entry.topic===topic ? 14-i : 0),0);
  return [...journalFeeds].filter(feed=>interests.has(feed.topic)).sort((a,b)=>weight(b.topic)-weight(a.topic));
}
let dailyRequest;
async function loadDailyReading() {
  const container = document.getElementById("daily-reading"); if (!container) return;
  const date = dayKey(), feeds = favoriteTopics(date);
  if (!feeds.length) { container.textContent = "Choose Psychology or Technology in Explore to see daily reading."; return; }
  let records = readList("journal-cache",[]);
  if (!records.some(record=>record.date===date)) {
    if (!dailyRequest) dailyRequest = Promise.allSettled(journalFeeds.map(async feed => {
      const endpoint = new URL("https://api.crossref.org/journals/"+feed.issn+"/works");
      endpoint.search = new URLSearchParams({sort:"published",order:"desc",rows:"35",select:"title,DOI,published",filter:"until-pub-date:"+date});
      const response = await fetch(endpoint,{signal:AbortSignal.timeout(10000),credentials:"omit",referrerPolicy:"no-referrer"});
      if (!response.ok) throw Error();
      const json = await response.json();
      return json.message.items.filter(item=>item.title?.[0] && /^10\.\d{4,9}\//.test(item.DOI)).map(item=>({date,topic:feed.topic,title:item.title[0],doi:item.DOI}));
    })).then(results=>{
      const updated = results.flatMap(r=>r.status==="fulfilled"?r.value:[]);
      if (updated.length) {
        const merged = [...updated,...records.filter(old=>!updated.some(item=>item.topic===old.topic))];
        writeList("journal-cache",merged); return merged;
      }
      return records;
    }).finally(()=>{dailyRequest=null;});
    records = await dailyRequest;
  }
  if (!container.isConnected) return;
  container.replaceChildren();
  const used = readList("journal-picks",[]), today = [];
  for (const [index,feed] of feeds.entries()) {
    const items = records.filter(r=>r.topic===feed.topic);
    const count = index===0?2:1;
    const chosen = [...items.filter(r=>used.some(u=>u.date===date && u.doi===r.doi)),...items.filter(r=>!used.some(u=>u.doi===r.doi)),...items];
    for (const item of [...new Map(chosen.map(r=>[r.doi,r])).values()].slice(0,count)) {
      const p = document.createElement("p"), link=document.createElement("a");
      link.href="https://doi.org/"+item.doi;link.target="_blank";link.rel="noopener noreferrer";link.textContent=item.title;
      link.onclick=()=>rememberTopic({key:item.doi,topic:item.topic});
      p.append(link,document.createElement("br"),feed.topic+" · "+feed.journal); container.append(p);
      today.push({date,doi:item.doi});
    }
  }
  if (today.length) writeList("journal-picks",[...used.filter(u=>u.date!==date),...today].slice(-90));
  else container.textContent="Daily journal picks need an internet connection. Your topic shelves are available below.";
}
function reminderSettings() {
  const section=document.createElement("section"), h=document.createElement("h2");
  h.textContent="Daily reading reminder";
  const label=document.createElement("label");label.textContent="Local time ";
  const time=document.createElement("input");time.type="time";time.value=readList("reminder-time",[])[0]||"20:00";label.append(time);
  const hint=document.createElement("p");hint.textContent="Import the event into your calendar and keep its alert enabled to get reminded even when MindStash is closed.";
  section.append(h,label,action("Add daily calendar reminder",()=>{
    if (!time.value) {time.focus();return;}
    writeList("reminder-time",[time.value]);
    const date=new Date(), [hour,minute]=time.value.split(":").map(Number);
    const start=new Date(date);start.setHours(hour,minute,0,0);if(start<=date)start.setDate(start.getDate()+1);
    const local=dayKey(start).replaceAll("-","")+"T"+time.value.replace(":","")+"00";
    const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//MindStash//Reading//EN","BEGIN:VEVENT","UID:daily-reading@mindstash.local","DTSTAMP:"+date.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,""),"DTSTART:"+local,"DURATION:PT5M","RRULE:FREQ=DAILY","SUMMARY:Read an idea in MindStash","URL:"+location.origin+location.pathname,"BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:PT0M","DESCRIPTION:Read an idea in MindStash","END:VALARM","END:VEVENT","END:VCALENDAR",""];
    const url=URL.createObjectURL(new Blob([lines.join("\r\n")],{type:"text/calendar;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="mindstash-daily.ics";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }),hint);return section;
}
// Each original scene ends with a decision the reader can revisit in practice.
const quickScenes = {
  "first-step":["After dinner, Isha puts a novel on the table. She wants to read a chapter, but on a tired evening even choosing where to begin feels like work. She leaves a bookmark at one paragraph and tries again tomorrow.","One paragraph after dinner gives you a clear finish line. If opening the book still feels hard, leave it open before you sit down to eat."],
  "defaults":["Dev reaches for his phone while the kettle boils. His thumb opens the same app before he remembers the article he saved. Tonight he swaps two icons. Tomorrow the familiar movement takes him somewhere different.","Move the saved article to the first screen. Watch what you actually open the next three times you pick up the phone."],
  "design-for-failure":["Your train enters a tunnel just as you tap Save. The screen spins. Did your note reach the server? Tapping again might make a duplicate. Closing the app might lose the only copy.","Keep the draft on the device and show its sync status. Give the note a stable ID so retrying after the tunnel updates the same note."],
  "margin":["A café can make twenty drinks in ten minutes. It accepts twenty advance orders for nine o’clock. When two walk-ins arrive, even a perfectly ordinary morning turns into a queue.","Reserve a few slots for walk-ins. Compare the quieter minutes you create with the delays customers would otherwise experience."],
  "recall":["Meera rereads a diagram twice. Every label looks familiar. On a blank sheet the next morning, she can draw the first arrow but cannot say what happens next. That gap tells her exactly where to look.","Sketch the diagram from memory, then check the missing arrow. Later, try again on a fresh sheet so the diagram itself cannot supply the answer."],
  "feedback":["A room cools and its heater switches on. The rising temperature eventually switches the heater off. Now imagine the switch is stuck: the room keeps warming even though the original problem has disappeared.","Trace what is measured, what changes in response, and how that change affects the next measurement. In the room, temperature plays both the first and last role."],
  "surprise":["Two trays of seedlings share a windowsill. One row leans toward the room instead of the window. Before turning the tray, Lina notices a mirror catching the afternoon sun.","Write a question you could investigate: does covering the mirror change the direction of new growth? Keep the odd detail that prompted the question."],
  "questions":["A team hears that readers leave because an article is too long. One reader says she actually stopped because she lost her place. Shortening the article and adding a bookmark would solve different problems.","Ask what evidence would distinguish the explanations. Watching someone resume the same article tomorrow might tell you more than another vote about length."]
};
let quickPage = 0;
function mountQuickRead(card) {
  const scene = quickScenes[card.key] || (card.series && card.scene && card.response ? [card.scene,card.response] : null);
  const passages = scene ? [scene[0],card.body,card.take] : [card.body,card.take];
  const labels = scene ? ["The scene","The idea","Try it"] : ["The idea","Try it"];
  const panel = document.createElement("section");
  panel.className = "lesson-beat";
  reader.querySelector(".reader-copy").replaceWith(panel);
  reader.querySelector(".reader-take").remove();
  const track = document.createElement("div");
  track.className = "quick-track";
  track.setAttribute("aria-hidden","true");
  labels.forEach(() => track.append(document.createElement("span")));
  panel.before(track);
  function draw(direction) {
    Array.from(track.children).forEach((segment,i) => segment.classList.toggle("filled",i <= quickPage));
    panel.dataset.direction = direction < 0 ? "back" : "forward";
    const last = quickPage === passages.length-1;
    panel.innerHTML = '<h3 tabindex="-1">'+labels[quickPage]+' · '+(quickPage+1)+'/'+passages.length+'</h3><p>'+html(passages[quickPage])+'</p>'
      +(last && scene ? '<details class="practice-example"><summary>See a worked response</summary><p>'+html(scene[1])+'</p></details>' : '')
      +'<div class="reader-actions">'+(quickPage ? '<button class="button" data-beat="-1">Back</button>' : '')
      +(last ? '' : '<button class="button primary" data-beat="1">'+labels[quickPage+1]+' →</button>')+'</div>';
    if (last && card.series) {
      const complete = action("Finish lesson", () => {
        const completed = new Set(readList("series-finished",[]));
        completed.add(card.key); writeList("series-finished",[...completed]);
        const next = cards.find(entry => entry.series === card.series && !completed.has(entry.key));
        if (next) {openReader(cards.indexOf(next),false);announce("Lesson completed. Next lesson opened.");}
        else {reader.close();announce("Series completed.");}
      });
      complete.classList.add("primary");panel.querySelector(".reader-actions").append(complete);
    }
    panel.querySelectorAll("[data-beat]").forEach(button => button.onclick = () => {const delta = Number(button.dataset.beat); quickPage += delta; draw(delta);});
    if (direction) panel.querySelector("h3").focus();
  }
  draw(false);
  return passages;
}
loadDailyReading();
let displayedReadingDate = dayKey();
function checkReadingDate() {
  const date = dayKey();
  if (date !== displayedReadingDate && document.visibilityState === "visible") {
    displayedReadingDate = date;
    refreshStreakButton();
    loadDailyReading();
  }
}
document.addEventListener("visibilitychange",checkReadingDate);
setInterval(checkReadingDate,60000);

// Original reading guide. Each entry pairs a concept with a worked example and a question.
const moneyLessons = [
  ["Follow a raise through the month",
   "Kiyosaki opens with two different views of what a paycheck can do. A higher salary can make life easier, but it tells you little about how much freedom a person has at the end of the month. Follow the money one step further and ask which commitments will claim the next paycheck.",
   "Imagine a raise of ₹5,000 a month. A new commute costs ₹2,000 and a loan payment takes ₹3,000. The raise was real. So are the two new commitments. Losing the job would leave one of those payments running.",
   "Which expense in that example would survive the loss of income?"],
  ["Read a purchase in two ways",
   "Kiyosaki uses the word asset to draw attention to cash coming in. Ordinary accounting asks a different question about ownership and value. Both views matter. An owner-occupied home can have substantial value while requiring cash every month for upkeep.",
   "Two people own identical cameras. One takes family photos. The other earns ₹4,000 from a shoot and spends ₹1,500 on travel and editing. Both own something valuable. Only the second camera helped generate cash that month, and the photographer also contributed time.",
   "What changes if the photographer gets no bookings next month?"],
  ["Separate a good month from a sound business",
   "Financial literacy starts with reading figures together. Revenue measures sales, profit takes costs into account, and cash on hand depends on when money actually moves. A single impressive number can conceal a shortfall.",
   "A designer invoices ₹12,000 today and pays a printer ₹3,000 immediately. The client pays in six weeks. The project can earn a profit while the designer still needs enough cash to cover the printer today.",
   "Which two dates would you want alongside the invoice amount?"],
  ["Notice what ownership requires",
   "The book distinguishes earning a wage from building something you own. Ownership can separate future earnings from hours already worked, but it also brings maintenance and uncertainty. The interesting question is what keeps producing value after the first sale.",
   "A tutor sells the same original practice workbook to two classes. Preparing the second copy takes little time. Answering questions, correcting mistakes and finding the next class still take work. Those recurring costs belong in the picture.",
   "Which parts of the tutor’s work can be reused, and which grow with every sale?"],
  ["Look for the skill inside the job",
   "Kiyosaki treats a job as a place to acquire capabilities as well as income. A skill becomes especially valuable when it fills a specific gap. A skilled maker who cannot explain what customers gain may learn more from a customer conversation than from another hour perfecting the product.",
   "A developer joins three support calls and hears customers describe the same confusing step in different words. She rewrites the setup screen and watches the next customer try it. The learning comes from observing the result of a decision.",
   "What small assignment would let you practise a skill and see feedback firsthand?"]
];
const books = [
  {id:"rich-dad-poor-dad", title:"Rich Dad Poor Dad", author:"Robert T. Kiyosaki", topic:"Money & work", cover:"RICH DAD", source:"https://richdad.com/faqs/", intro:"Follow five everyday decisions about pay, ownership and learning through Kiyosaki’s lens.", lessons:moneyLessons},
  {id:"atomic-habits", title:"Atomic Habits", author:"James Clear", topic:"Psychology", cover:"ATOMIC HABITS", source:"https://jamesclear.com/atomic-habits", intro:"Why does a plan that sounds easy on Sunday disappear by Tuesday? Follow one reader as she redesigns the few minutes after breakfast.", lessons:[
    ["Give the intention an appointment","A goal describes an outcome. A repeatable routine specifies the moment you can act. An existing event makes a useful cue because you can recognise it even when the clock changes.","Mira means to read every morning. On Tuesday breakfast runs late and her 8 a.m. alarm interrupts the dishes. She tries a different cue: when she sets down her empty cup, she opens the book. That sequence can travel with her on a weekend.","Which event in your day happens reliably even when its time changes?"],
    ["Make the first minute easy","An activity can be appealing while its setup is exhausting. Shrinking the opening action gives you a version you can practise even on a busy day. Once started, you can choose whether to continue.","Mira’s book is in a bag in the hallway; her phone is beside her plate. Tonight she leaves the book open at breakfast. Tomorrow the entry requirement is one paragraph. Reading a whole chapter is still available on a quiet morning.","What could you arrange tonight to remove one decision tomorrow?"],
    ["Count the action you want to repeat","A visible record gives a small action an immediate consequence. Choose a measure close to the behaviour you value. A streak can reward opening an app even when your real aim is to understand what you read.","Mira used to tick a box after opening a book. She changes the rule: after reading, she writes one sentence she could explain to a friend. On Friday her five sentences help her choose which idea deserves a second look.","If someone saw only your tracker, what would they think you were practising?"]
  ]},
  {id:"elements-of-computing-systems", title:"The Elements of Computing Systems", author:"Noam Nisan and Shimon Schocken", topic:"Technology", cover:"COMPUTING SYSTEMS", source:"https://www.nand2tetris.org/book", intro:"Trace a tiny decision from a circuit to a running program. Each layer gives the next one a simpler way to describe work.", lessons:[
    ["Build a decision out of bits","A logic gate has a small promise about its output for every possible input. Connecting gates lets a circuit express a more interesting rule. A complete table of cases gives you a way to check your design before you use it as a building block.","Imagine a lamp with two switches. It should glow when exactly one switch is on. List both off, left only, right only and both on. An ordinary OR gate gets the first three cases right and the last one wrong. That last row tells you exactly what condition to exclude.","How would the four outputs change if both switches had to be on?"],
    ["Explain what survives a clock tick","Logic alone can tell you what follows from the inputs right now. A running program also needs yesterday’s result, even if yesterday was just one clock tick ago. A register holds a value so that a later operation can use it.","A score starts at four. An adder computes five from four plus one. Until the circuit stores five, the displayed score can still be four. Separating calculation from storage explains how a counter can advance once per tick.","If a register’s write control stays off, what should happen to its stored score?"],
    ["Translate a line into smaller promises","A line of high-level code hides several operations. A compiler expresses its meaning in simpler instructions. Lower layers carry those instructions out without needing to understand words like score or player.","Read score = score + 1 from right to left: fetch the old value, add one, and store the result where future reads expect it. A mistake in the final destination can leave the arithmetic correct and the on-screen counter frozen.","Which intermediate result would you inspect to distinguish a calculation error from a storage error?"]
  ]}
];
function mountBooks() {
  const shelf = document.getElementById("book-shelf");
  if (!shelf) return;
  shelf.innerHTML = '<h2>Books in lessons</h2><div class="book-grid">'+books.map(book => {
    const count = readList(book.id+"-lessons", []).length;
    return '<button class="book-entry" data-book="'+book.id+'"><span class="book-cover"><small>'+html(book.topic)+'</small><strong>'+html(book.title)+'</strong><small>'+html(book.author)+'</small></span><small data-progress>'+book.lessons.length+' lessons · '+count+' completed</small></button>';
  }).join("")+'</div>';
  shelf.querySelectorAll("[data-book]").forEach(button => button.onclick = () => {
    const dialog = document.getElementById("book-reader");
    showBookPage(dialog, books.find(book => book.id === button.dataset.book));
    dialog.showModal();
  });
}
const practiceExamples = {
  "rich-dad-poor-dad": [
    "The loan payment still falls due. Compare that with the commute: if the job disappears, some travel costs may disappear with it. Two expenses of the same size can leave very different obligations.",
    "Without bookings, the photographer collects nothing that month. Insurance or equipment payments may continue. Try drawing two columns: what the camera could sell for today, and what it cost or earned this month.",
    "Mark the printer’s payment date and the date the client’s money arrives. The distance between those marks is the period the designer must finance, even if the project is profitable.",
    "The explanations and layouts can serve another class. Individual feedback takes fresh time. Before accepting twice as many classes, the tutor could measure the hours spent on each kind of work.",
    "One possible assignment is to observe someone using a feature you built. Ask them to think aloud, change one confusing detail, then watch a different person try it."
  ],
  "atomic-habits": [
    "Try a cue you can point to: putting your breakfast cup in the sink. Even if breakfast runs late, that moment still exists. Pick one small action you could attach to it tomorrow.",
    "If finding your place is the stumbling block, leave a bookmark at the next paragraph. Tomorrow, notice whether that changed the time between sitting down and actually reading.",
    "A log of app opens measures visits. A notebook of one-sentence explanations leaves a trail of ideas you can recall. Look at yesterday’s entry and try explaining it without looking."
  ],
  "elements-of-computing-systems": [
    "With an AND rule, both off gives 0, left only gives 0, right only gives 0, and both on gives 1. Compare the last row with the original lamp rule. A single input combination can distinguish two circuits.",
    "The stored score stays at four. The adder can produce five at its output, but the register needs an enabled write at the clock edge to retain that result.",
    "Inspect the value immediately after addition. If it is five but the score location still holds four after the write, follow the destination address and the write control."
  ]
};
function showBookPage(dialog, book, index, step = 0) {
  if (dialog.open) window.speechSynthesis?.cancel();
  dialog.onclose = () => window.speechSynthesis?.cancel();
  if (book.lessons[index]) dialog.style.setProperty("--cover-photo",'url("./covers/'+book.id+'-lesson-'+index+'.webp")');
  else dialog.style.removeProperty("--cover-photo");
  const bookProgressKey = book.id+"-lessons";
  const done = readList(bookProgressKey, []);
  const lesson = book.lessons[index];
  const title = lesson ? lesson[0] : book.title;
  let body;
  if (lesson) {
    const labels = ["The scene","The idea","Try it"];
    const passages = [lesson[2],lesson[1],lesson[3]];
    const practice = step === 2 ? '<details class="practice-example"><summary>See a worked response</summary><p>'+html(practiceExamples[book.id][index])+'</p></details>' : '';
    const forward = step < 2 ? '<button class="button primary" data-step="1">'+labels[step+1]+' →</button>'
      : '<button class="button primary" data-finish>'+ (index+1 === book.lessons.length ? 'Finish lesson' : 'Finish &amp; continue')+'</button>';
    body = '<section class="lesson-beat"><h3 tabindex="-1">'+labels[step]+' · '+(step+1)+'/3</h3><p>'+html(passages[step])+'</p>'+practice+'</section><div class="reader-actions"><button class="button" data-contents>All lessons</button>'
      +(step ? '<button class="button" data-step="-1">Back</button>' : '')+forward+'</div>';
  } else {
    const next = book.lessons.findIndex((_,i) => !done.includes(i));
    const action = next < 0 ? "Read again" : done.length ? "Continue reading" : "Start reading";
    const chapters = book.lessons.map(([name],i) => {
      const status = done.includes(i) ? '<span aria-label="Completed">✓</span>' : '<span aria-hidden="true">›</span>';
      return '<li><button class="book-chapter" data-lesson="'+i+'"><span>'+String(i+1).padStart(2,"0")+'</span><img src="./covers/'+book.id+'-lesson-'+i+'.webp" width="64" height="48" alt="">'+html(name)+status+'</button></li>';
    }).join("");
    body = '<p>'+html(book.intro)+'</p><button class="button primary" data-lesson="'+Math.max(0,next)+'">'+action+'</button><ol aria-label="Lessons">'+chapters+'</ol><a href="'+html(book.source)+'" target="_blank" rel="noopener">About this book</a>';
  }
  dialog.dataset.book = book.id;
  const eyebrow = lesson ? html(book.title) + " · Lesson " + (index+1) + " of " + book.lessons.length : html(book.topic);
  const heading = '<header class="book-cover book-banner"><small>'+eyebrow+'</small><h2 id="book-heading" tabindex="-1">'+html(title)+'</h2>'
    +(lesson ? '' : '<span>'+html(book.author)+'</span>')+'</header>';
  const segments = book.lessons.map((_,i) => '<span class="'+(done.includes(i) ? 'read' : '')+'"></span>').join('');
  const meter = '<div class="book-meter"><small>'+done.length+' of '+book.lessons.length+' lessons completed</small><div aria-hidden="true">'+segments+'</div></div>';
  dialog.innerHTML = '<button class="reader-close" aria-label="Close book">×</button>'+heading+'<div class="reader-body">'+meter+body+'</div>';
  if (lesson) {
    const narration = document.createElement("div"); narration.className = "reader-actions";
    dialog.querySelector(".lesson-beat").append(narration);
    appendSpeech(narration,dialog,[lesson[0],[lesson[2],lesson[1],lesson[3]][step]]);
  }
  dialog.scrollTop = 0;
  if (dialog.open) dialog.querySelector(lesson ? ".lesson-beat h3" : "h2").focus({preventScroll:true});
  dialog.querySelector(".reader-close").onclick = () => dialog.close();
  dialog.querySelectorAll("[data-lesson]").forEach(button => button.onclick = () => showBookPage(dialog,book,Number(button.dataset.lesson)));
  if (lesson) {
    dialog.querySelector("[data-contents]").onclick = () => showBookPage(dialog,book);
    dialog.querySelectorAll("[data-step]").forEach(button => button.onclick = () => showBookPage(dialog,book,index,step+Number(button.dataset.step)));
    if (step < 2) return;
    dialog.querySelector("[data-finish]").onclick = () => {
      const completed = readList(bookProgressKey, []);
      recordDay();
      if (!completed.includes(index)) {
        writeList(bookProgressKey,[...completed,index]);
        if (journalFeeds.some(feed => feed.topic === book.topic)) {
          rememberTopic({key:"book/"+book.id+"/"+index,topic:book.topic},"book");
        }
      }
      const progress = document.querySelector('[data-book="'+book.id+'"] [data-progress]');
      if (progress) progress.textContent = book.lessons.length+" lessons · "+readList(bookProgressKey,[]).length+" completed";
      showBookPage(dialog,book,index+1);
    };
  }
}
mountBooks();
function readingSyncControls() {
  const section=document.createElement("details"); section.className="reading-tools";
  const heading=document.createElement("summary"); heading.textContent="Sync notes and saved ideas"; section.append(heading);
  const status=document.createElement("p"); status.setAttribute("role","status");
  if (!hasLocalBackend) {
    status.textContent="Open MindStash through a private localhost connection to sync. Reading backups are available on this device.";
    section.append(status); return section;
  }
  const keyField=document.createElement("input"); keyField.type="password"; keyField.autocomplete="off"; keyField.maxLength=64;
  keyField.className="search-field"; keyField.setAttribute("aria-label","Private pairing code");
  keyField.value=readList("sync-key",[])[0] || "";
  const help=document.createElement("p"); help.textContent="Use the same private pairing code on both devices. Your notes, collections, streak, reviews, book progress and saved built-in ideas travel together. Select the import option to copy private source files to your paired vault.";
  const imports=document.createElement("input");imports.type="checkbox";
  const includeLabel=document.createElement("label");includeLabel.append(imports," Include imported ideas and documents in this sync");
  const conflicts=document.createElement("div");
  const call=async request=>{
    const response=await fetch("/api/sync",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(request),signal:AbortSignal.timeout(15000)});
    const result=await response.json();
    if (!response.ok) throw Error(result.error || "Could not sync.");
    return result;
  };
  const known=new Map(cards.filter(card=>!card.key.startsWith("personal-")).map(card=>[card.key,card]));
  const listFields = ["seen","reading-days","series-finished","less-like-this",...books.map(book=>book.id+"-lessons")];
  const personalKey = key => imports.checked && typeof key==="string" && key.startsWith("personal-");
  const supported = key => known.has(key) || personalKey(key);
  function validMember(field,value) {
    if (field==="reading-days") return /^\d{4}-\d{2}-\d{2}$/.test(value);
    const book=books.find(item=>item.id+"-lessons"===field);
    if (book) return Number.isInteger(value) && value>=0 && value<book.lessons.length;
    return supported(value);
  }
  // Encode path components separately so collection names and card IDs can contain punctuation.
  function entity(id) {
    const [type,...parts]=id.split("/");
    if (["note","saved","review"].includes(type) && parts.length===1 && supported(parts[0])) return {type,key:parts[0],title:known.get(parts[0])?.title || parts[0]};
    if (imports.checked && type==="idea" && parts.length===1 && personalKey(parts[0])) return {type,key:parts[0],title:parts[0]};
    if (imports.checked && type==="doc" && parts.length===1) return {type,key:decodeURIComponent(parts[0]),title:"Imported document"};
    if (type==="member" && parts.length===2 && listFields.includes(parts[0])) {
      const [field,encoded]=parts;
      let value;try {value=JSON.parse(decodeURIComponent(encoded));} catch {return;}
      if (validMember(field,value)) return {type,field,value,title:field};
    }
    if ((type==="collection" || (imports.checked && type==="group-personal")) && parts.length===1) {
      let name;try {name=decodeURIComponent(parts[0]);} catch {return;}
      if(name && name.length<=80) return {type,key:name,title:name};
    }
  }
  function snapshot(docValues={}) {
    const entries=[];
    for(const key of readList("saved",[])) if(supported(key)) entries.push(["saved/"+key,"1"]);
    for(const [key,note] of readList("notes",[])) if(supported(key)) entries.push(["note/"+key,note]);
    for(const field of listFields) for(const value of readList(field,[])) {
      if(validMember(field,value)) entries.push(["member/"+field+"/"+encodeURIComponent(JSON.stringify(value)),"1"]);
    }
    for(const [key,review] of readList("reviews",[])) if(supported(key)) entries.push(["review/"+key,JSON.stringify(review)]);
    for(const [name,members] of readList("collections",[])) {
      entries.push(["collection/"+encodeURIComponent(name),JSON.stringify(members.filter(k=>known.has(k)).sort())]);
      const personal=members.filter(personalKey).sort();
      if(personal.length) entries.push(["group-personal/"+encodeURIComponent(name),JSON.stringify(personal)]);
    }
    if(imports.checked) {
      for(const card of readList("personal-cards",[])) entries.push(["idea/"+card.key,JSON.stringify(card)]);
      entries.push(...Object.entries(docValues));
    }
    return Object.fromEntries(entries);
  }
  async function getDigest(file) {
    const bytes=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());
    return [...new Uint8Array(bytes)].map(value=>value.toString(16).padStart(2,"0")).join("");
  }
  async function readDocuments() {
    const values={}, files=new Map();
    for(const doc of await documentOperation("readonly",store=>store.getAll())) {
      const digest=await getDigest(doc.file), id="doc/"+encodeURIComponent(doc.id);
      values[id]=JSON.stringify({digest,name:doc.name,pdf:!!doc.pdf,sourceUrl:doc.sourceUrl || "",linkOnly:!!doc.linkOnly});
      files.set(id,doc.file);
    }
    return {values,files};
  }
  async function attachment(key,digest,file) {
    const headers={Authorization:"Bearer "+key,"x-content-sha256":digest,"x-attachment-action":file?"write":"read"};
    if(file) headers["Content-Type"]="application/octet-stream";
    const res=await fetch("/api/sync/blob",{method:"POST",headers,body:file,signal:AbortSignal.timeout(60000)});
    if(!res.ok) throw Error("Could not transfer a source document. Retry when connected.");
    if(!file) return res.blob();
  }
  const create=action("Create pairing code",async()=>{
    create.disabled=true;
    try {
      const result=await call({create:true}); keyField.value=result.key; keyField.type="text"; reveal.textContent="Hide code";
      status.textContent="Copy this private code to your other device, then sync.";
    } catch(error){status.textContent=error.message;} finally{create.disabled=false;}
  });
  const reveal=action("Show code",()=>{
    keyField.type=keyField.type==="password"?"text":"password"; reveal.textContent=keyField.type==="password"?"Show code":"Hide code";
  });
  let resolutions=new Map();
  const sync=action("Sync now",async()=>{
    const key=keyField.value.trim();
    if (!/^[a-f0-9]{64}$/.test(key)){status.textContent="Create or enter a pairing code first.";return;}
    sync.disabled=imports.disabled=create.disabled=true; conflicts.replaceChildren();
    try {
      const documents=imports.checked ? await readDocuments() : {values:{},files:new Map()};
      const remote=await call({key}), local=snapshot(documents.values);
      const previous=readList("sync-base",[]), base=previous[0]===key ? previous[1] || {} : {};
      const merged={...remote.state};
      for(const id of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote.state)])){
        const record=entity(id);
        if (!record) continue;
        const a=local[id], b=remote.state[id], old=base[id];
        let value;
        if (a===b || b===old) value=a;
        else if (a===old) value=b;
        else {
          const signature=JSON.stringify([key,id,a,b]), answer=resolutions.get(signature);
          if (!answer) {
            const field=document.createElement("fieldset"), legend=document.createElement("legend");
            legend.textContent=record.title;
            field.append(legend);
            for(const [label,side,content] of [["This device","local",a],["Synced copy","remote",b]]) {
              const line=document.createElement("label"), radio=document.createElement("input");
              radio.type="radio";radio.name=id;radio.onchange=()=>resolutions.set(signature,side);
              line.append(radio,document.createTextNode(label+" · "+(content ?? "Removed")));field.append(line);
            }
            conflicts.append(field);continue;
          }
          value=answer==="local"?a:b;
        }
        if (value===undefined) delete merged[id]; else merged[id]=value;
      }
      if(conflicts.childElementCount){status.textContent="Choose the version to keep for each conflict, then sync again.";return;}
      const incoming=[], removed=[];
      if(imports.checked) {
        for(const [id,encoded] of Object.entries(merged)) {
          if(!id.startsWith("doc/")) continue;
          const meta=JSON.parse(encoded);
          if(!meta || !/^[a-f0-9]{64}$/.test(meta.digest) || typeof meta.name!=="string" || typeof meta.pdf!=="boolean") throw Error("Invalid synced document.");
          if(local[id]===encoded) {
            if(remote.state[id]!==encoded) await attachment(key,meta.digest,documents.files.get(id));
          } else {
            const blob=await attachment(key,meta.digest);
            if(await getDigest(blob)!==meta.digest) throw Error("Document verification failed.");
            const file=new File([blob],meta.name,{type:meta.pdf?"application/pdf":"text/plain"});
            if(meta.pdf && !(await file.slice(0,5).text()).startsWith("%PDF-")) throw Error("Invalid synced PDF.");
            let pages=[];if(meta.pdf) {try{pages=await extractPdf(file);}catch{}}
            incoming.push({id:entity(id).key,name:meta.name,file,pdf:meta.pdf,sourceUrl:meta.sourceUrl || undefined,linkOnly:meta.linkOnly===true,pages});
          }
        }
        for(const id of Object.keys(documents.values)) if(!(id in merged)) removed.push(entity(id).key);
      }
      await call({key,revision:remote.revision,state:merged});
      if(JSON.stringify(snapshot(imports.checked?(await readDocuments()).values:{}))!==JSON.stringify(local)) throw Error("This device changed during sync. Retry to merge.");
      const savedKeys=readList("saved",[]).filter(k=>!supported(k)), notePairs=readList("notes",[]).filter(([k])=>!supported(k));
      for(const [id,value] of Object.entries(merged)){
        if(id.startsWith("saved/") && supported(id.slice(6)) && value==="1") savedKeys.push(id.slice(6));
        if(id.startsWith("note/") && supported(id.slice(5))) notePairs.push([id.slice(5),value]);
      }
      // An opt-out device has never received the private attachments it skipped.
      // Preserve its old baseline for those entries so a later opt-in is a pull.
      const appliedBase={...base};
      for(const id of new Set([...Object.keys(base),...Object.keys(merged)])){
        if(!entity(id)) continue;
        if(id in merged) appliedBase[id]=merged[id]; else delete appliedBase[id];
      }
      const changes = {saved:savedKeys,notes:notePairs,"sync-key":[key],"sync-base":[key,appliedBase]};
      for(const field of listFields) changes[field]=readList(field,[]).filter(value=>!validMember(field,value));
      const reviewPairs=readList("reviews",[]).filter(([key])=>!supported(key));
      const collectionMap=new Map(readList("collections",[]).map(([name,members])=>[name,members.filter(k=>!supported(k))]).filter(([,members])=>members.length));
      for(const [id,value] of Object.entries(merged)) {
        const record=entity(id);
        if(record?.type==="member" && value==="1") changes[record.field].push(record.value);
        if(record?.type==="review") {
          const review=JSON.parse(value);
          if (!review || typeof review.due!=="string" || !Number.isInteger(review.interval)) throw Error("Invalid synced review.");
          reviewPairs.push([record.key,review]);
        }
        if(record?.type==="collection" || record?.type==="group-personal") {
          const members=JSON.parse(value);
          if (!Array.isArray(members) || !members.every(k=>typeof k==="string")) throw Error("Invalid synced collection.");
          collectionMap.set(record.key,[...(collectionMap.get(record.key)||[]),...members.filter(k=>record.type==="group-personal"?personalKey(k):known.has(k))]);
        }
      }
      changes.reviews=reviewPairs;changes.collections=[...collectionMap];
      if(imports.checked) {
        changes["personal-cards"]=[];
        for(const [id,encoded] of Object.entries(merged)) {
          if(!id.startsWith("idea/")) continue;
          const card=JSON.parse(encoded);
          if(!card || card.key!==id.slice(5) || !personalKey(card.key) ||
             !["title","topic","body","source","take"].every(k=>typeof card[k]==="string") ||
             !Number.isInteger(card.art) || card.art<0 || card.art>7) throw Error("Invalid synced personal idea.");
          changes["personal-cards"].push(card);
        }
      }
      if (incoming.length || removed.length) await documentOperation("readwrite",store=>[
        ...removed.map(id=>store.delete(id)),...incoming.map(doc=>store.put(doc))
      ].at(-1));
      const previousValues = new Map();
      try {
        for (const [field,value] of Object.entries(changes)) {
          const name = "mindstash.v1."+field;
          previousValues.set(name,localStorage.getItem(name));
          localStorage.setItem(name,JSON.stringify(value));
        }
      } catch (error) {
        for (const name of previousValues.keys()) localStorage.removeItem(name);
        for (const [name,value] of previousValues) if (value!==null) localStorage.setItem(name,value);
        throw error;
      }
      if(imports.checked && JSON.stringify(personalCards)!==JSON.stringify(changes["personal-cards"])) {
        location.reload();return;
      }
      notes.clear();notePairs.forEach(([k,v])=>notes.set(k,v));
      saved.clear();restoreCards("saved").forEach(i=>saved.add(i));
      groups.clear();collectionMap.forEach((members,name)=>groups.set(name,members));
      reviews.clear();reviewPairs.forEach(([id,value])=>reviews.set(id,value));
      seen.clear();restoreCards("seen").forEach(i=>seen.add(i));
      readingDays.clear();changes["reading-days"].forEach(day=>readingDays.add(day));refreshStreakButton();
      resolutions.clear();keyField.type="password";reveal.textContent="Show code";status.textContent="Notes and saved ideas synced.";
    } catch(error){status.textContent=error.message || "Could not sync. Retry when connected.";} finally{sync.disabled=imports.disabled=create.disabled=false;}
  });
  section.append(help,keyField,reveal,create,includeLabel,sync,conflicts,status);return section;
}
