const notes = new Map(readList("notes", []).filter(pair => Array.isArray(pair) && pair.length === 2 && pair.every(value => typeof value === "string")));
function readerExtras(card) {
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
  if ("speechSynthesis" in window) {
    const listen = document.createElement("button");
    listen.className = "button";
    listen.textContent = "Listen";
    listen.onclick = () => {
      if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
      const voice = new SpeechSynthesisUtterance([card.title, card.body, card.take].join(". "));
      voice.onend = () => { listen.textContent = "Listen"; };
      voice.onerror = () => { listen.textContent = "Listen"; announce("Speech unavailable on this device"); };
      listen.textContent = "Stop listening";
      speechSynthesis.speak(voice);
    };
    section.append(listen);
  }
  const tools = document.createElement("details");
  tools.className = "reading-tools";
  const summary = document.createElement("summary");
  summary.textContent = "Notes and collections";
  tools.append(summary, section, collectionEditor(card));
  reader.querySelector(".reader-body").append(tools);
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
  navigator.serviceWorker.register("/offline.js").catch(() => announce("Offline reading unavailable"));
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
    section.append(title, grid, action("Delete collection", () => {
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
    if (["localhost","127.0.0.1"].includes(location.hostname)) body.append(askAboutDocument(text, doc.name));
  }
  dialog.append(body); document.body.append(dialog);
  dialog.addEventListener("close", () => { if (url) URL.revokeObjectURL(url); dialog.remove(); }, {once:true});
  dialog.showModal(); close.focus();
}
async function renderDocuments() {
  const section = document.createElement("section");
  const title = document.createElement("h2"); title.textContent = "My documents";
  const label = document.createElement("label"); label.textContent = "Import a PDF, Markdown or text file (up to 10 MB)";
  const input = document.createElement("input"); input.type = "file"; input.accept = ".pdf,.md,.txt";
  label.className = "document-import"; label.append(input); section.append(title, label, pasteArticle()); screen.querySelector(".page").append(section);
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    const pdf = /\.pdf$/i.test(file.name);
    if (!/\.(pdf|md|txt)$/i.test(file.name) || !file.size || file.size > 10000000 ||
        (pdf && !(await file.slice(0,5).text()).startsWith("%PDF-"))) {
      input.value = ""; announce("Choose a valid PDF, Markdown or text file up to 10 MB"); return;
    }
    try {
      const id = [file.name,file.size,file.lastModified].join("|");
      let pages = [];
      if (pdf) {
        input.disabled = true;
        try { pages = await extractPdf(file); } catch { /* Keep the original available in the reader. */ }
      }
      await documentOperation("readwrite", store => store.put({id,name:file.name,file,pdf,pages}));
      if (section.isConnected) renderScreen(); announce(pdf && !pages.length ? "PDF saved. Searchable text unavailable." : "Document imported");
    } catch { announce("Could not save document. Check browser storage."); }
  };
  try {
    const docs = await documentOperation("readonly", store => store.getAll());
    const search = document.createElement("input");
    search.type = "search"; search.className = "search-field"; search.placeholder = "Find a document by title";
    search.setAttribute("aria-label", search.placeholder);
    if (docs.some(doc => !doc.pdf || doc.pages?.length)) section.append(librarySearch(docs));
    if (docs.length) section.append(search);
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
  if (!readingDays.has(today)) { readingDays.add(today); writeList("reading-days", [...readingDays]); }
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
      const previous = reviews.get(card.key)?.interval || 0;
      const interval = remembered ? Math.min(60,Math.max(2,previous*2)) : 1;
      const next = new Date(); next.setDate(next.getDate()+interval);
      reviews.set(card.key,{due:dayKey(next),interval});writeList("reviews",[...reviews]);renderScreen();
    }
    panel.append(action("Practice tomorrow", () => rate(false)),action("Remembered", () => rate(true)));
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
      const file = new File([content+"\n\nSource: "+sourceName], name+".txt", {type:"text/plain"});
      await documentOperation("readwrite", store => store.put({id:"passage:"+name+":"+content,name,file,pdf:false}));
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
  section.append(heading, source, question, ask, result, save);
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
  const panel = document.createElement("section");
  const heading = document.createElement("h3"); heading.textContent = "Search document text";
  const input = document.createElement("input"); input.className = "search-field"; input.type = "search";
  input.placeholder = "Keywords to find in your documents"; input.setAttribute("aria-label",input.placeholder);
  const results = document.createElement("div"); results.setAttribute("aria-live","polite");
  const search = action("Search passages", async () => {
    if (!input.value.trim()) { input.focus(); return; }
    const query = input.value;
    search.disabled = true;
    try {
      const top = [];
      for (const doc of docs) {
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
        details.append(summary, passage);
        if (["localhost","127.0.0.1"].includes(location.hostname)) details.append(askAboutDocument(passage,item.name));
        results.append(details);
      }
      if (!results.childElementCount) results.textContent = "No matching passages.";
    } catch { results.textContent = "Could not read a document."; }
    finally { search.disabled = false; }
  });
  input.onkeydown = event => { if (event.key === "Enter" && !search.disabled) search.click(); };
  panel.append(heading,input,search,results);
  return panel;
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
      const id = "article:"+Date.now()+":"+Math.random().toString(36).slice(2);
      await documentOperation("readwrite", store => store.put({id,name:title,file,pdf:false}));
      if (details.isConnected) renderScreen(); announce("Article saved");
    } catch { announce("Could not save article"); submit.disabled = false; }
  });
  details.className = "reading-tools"; details.append(summary,name,source,body,submit);
  return details;
}
async function extractPdf(file) {
  const pdfjs = await import("/vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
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
