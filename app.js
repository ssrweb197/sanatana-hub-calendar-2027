(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const monthsTe = ["జనవరి","ఫిబ్రవరి","మార్చి","ఏప్రిల్","మే","జూన్","జూలై","ఆగస్టు","సెప్టెంబర్","అక్టోబర్","నవంబర్","డిసెంబర్"];
  const weekdaysTe = ["ఆదివారం","సోమవారం","మంగళవారం","బుధవారం","గురువారం","శుక్రవారం","శనివారం"];
  const minMonth = new Date(2026, 11, 1);
  const maxMonth = new Date(2027, 11, 1);
  let shownMonth = new Date(2026, 11, 1);
  let selectedDate = new Date(2026, 11, 19);
  const city = $("citySelect");
  const grid = $("daysGrid");

  const sameDay = (a,b) => a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
  const inRange = d => d >= new Date(2026,11,19) && d <= new Date(2027,11,31);

  const tithiTe = {Navami:"నవమి",Dasami:"దశమి",Ekadasi:"ఏకాదశి",Dwadasi:"ద్వాదశి",Trayodasi:"త్రయోదశి",Chaturdasi:"చతుర్దశి",Pournami:"పౌర్ణమి",Amavasya:"అమావాస్య",Padyami:"పాడ్యమి",Vidiya:"విదియ",Thadiya:"తదియ",Chavithi:"చవితి",Panchami:"పంచమి",Shashti:"షష్ఠి",Saptami:"సప్తమి",Ashtami:"అష్టమి"};
  const nakTe = {Ashwini:"అశ్విని",Bharani:"భరణి",Krittika:"కృత్తిక",Rohini:"రోహిణి",Mrigashira:"మృగశిర",Ardra:"ఆర్ద్ర",Punarvasu:"పునర్వసు",Pushya:"పుష్యమి",Ashlesha:"ఆశ్లేష",Magha:"మఖ",Purva_Phalguni:"పుబ్బ",Uttara_Phalguni:"ఉత్తర",Hasta:"హస్త",Chitra:"చిత్త",Swati:"స్వాతి",Vishakha:"విశాఖ",Anuradha:"అనూరాధ",Jyeshtha:"జ్యేష్ఠ",Mula:"మూల",Purva_Ashadha:"పూర్వాషాఢ",Uttara_Ashadha:"ఉత్తరాషాఢ",Shravana:"శ్రవణం",Dhanishta:"ధనిష్ఠ",Shatabhisha:"శతభిషం",Purva_Bhadrapada:"పూర్వాభాద్ర",Uttara_Bhadrapada:"ఉత్తరాభాద్ర",Revati:"రేవతి"};
  let referenceRows = [];
  let referenceReady = false;
  function loadReference() {
    try {
      const b64 = window.PANCHANG_GZIP_B64;
      if (!b64 || !("DecompressionStream" in window)) return;
      const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).json()
        .then(rows => { referenceRows = rows; referenceReady = true; updateDetails(); renderCalendar(); })
        .catch(() => {});
    } catch (_) {}
  }
  function updateDetails() {
    const d = selectedDate;
    $("selectedFullDate").textContent = monthsTe[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
    $("weekday").textContent = weekdaysTe[d.getDay()];
    const is2027 = d.getFullYear() === 2027;
    const isHyd = city.value === "Hyderabad";
    const dec19 = d.getFullYear()===2026 && d.getMonth()===11 && d.getDate()===19 && isHyd;
    const dec20 = d.getFullYear()===2026 && d.getMonth()===11 && d.getDate()===20 && isHyd;
    const r = is2027 && isHyd && referenceReady ? referenceRows.find(x => x.m === d.getMonth()+1 && x.d === d.getDate()) : null;
    const set = (id, value) => $(id).textContent = value || "—";
    if (dec19) {
      set("paksha","శుక్ల పక్షం");
      set("tithi","దశమి • రాత్రి 10:09 వరకు; ఏకాదశి తర్వాత");
      set("nakshatra","రేవతి • సాయంత్రం 3:58 వరకు; అశ్విని తర్వాత");
      set("yoga","వరీయాన్ • ఉదయం 10:35 వరకు; పరిఘ తర్వాత");
      set("karana","తైతుల • ఉదయం 10:48 వరకు; గరజ • రాత్రి 10:09 వరకు");
      set("sunrise","ఉదయం 6:40");
      set("sunset","సాయంత్రం 5:46");
      set("rahu","ఉదయం 9:27 – 10:50");
      set("yamaganda","మధ్యాహ్నం 1:36 – 3:00");
      set("gulika","ఉదయం 6:40 – 8:04");
      $("festivalValue").textContent = "పంచకము, గండమూలం, రవి యోగం, విడాల యోగం.";
      $("dataMessage").textContent = "డిసెంబర్ 19, 2026 హైదరాబాద్ పంచాంగం Drik Panchang వివరాల ఆధారంగా చేర్చబడింది. అన్ని సమయాలు IST. ఇతర తేదీల వివరాలు ధృవీకరణ తర్వాత చేర్చుతాం.";
      $("dataStatus").textContent = "Drik Panchang ఆధారం";
    } else if (dec20) {
      set("paksha","శుక్ల పక్షం");
      set("tithi","ఏకాదశి • రాత్రి 8:15 వరకు; ద్వాదశి తర్వాత");
      set("nakshatra","అశ్విని • మధ్యాహ్నం 2:56 వరకు; భరణి తర్వాత");
      set("yoga","పరిఘ • ఉదయం 8:10 వరకు; శివ యోగం తర్వాత");
      set("karana","వణిజ • ఉదయం 9:18 వరకు; విష్టి • రాత్రి 8:15 వరకు; బవ తర్వాత");
      set("sunrise","ఉదయం 6:41");
      set("sunset","సాయంత్రం 5:46");
      set("rahu","సాయంత్రం 4:23 – 5:46");
      set("yamaganda","మధ్యాహ్నం 12:14 – 1:37");
      set("gulika","మధ్యాహ్నం 3:00 – 4:23");
      $("festivalValue").textContent = "మోక్షద ఏకాదశి • వైకుంఠ ఏకాదశి • గీతా జయంతి";
      $("dataMessage").textContent = "డిసెంబర్ 20, 2026 హైదరాబాద్ పంచాంగ వివరాలు Drik Panchang మరియు KalPanchangతో పోల్చి చేర్చబడ్డాయి. వేర్వేరు మూలాల్లో కొన్ని సమయాలకు 1 నిమిషం తేడా ఉంది. అన్ని సమయాలు IST.";
      $("dataStatus").textContent = "పోల్చి పరిశీలించిన డేటా";
    } else if (r && isHyd) {
      set("paksha", r.paksha === "K" ? "కృష్ణ పక్షం" : "శుక్ల పక్షం");
      set("tithi", (tithiTe[r.tithi] || r.tithi || "—") + (r.tEnd ? " • ముగింపు " + r.tEnd : ""));
      set("nakshatra", (nakTe[r.nak.replace(/ /g,"_")] || r.nak || "—") + (r.nEnd ? " • ముగింపు " + r.nEnd : ""));
      set("festivalValue", r.notes || "ప్రత్యేక పండుగ / వ్రతం నమోదు లేదు");
      $("dataMessage").textContent = "హైదరాబాద్ 2027 reference dataset ఆధారంగా తిథి, నక్షత్రం, పక్షం వివరాలు చూపిస్తున్నాం. ఇవి స్వతంత్రంగా పూర్తిగా ధృవీకరించిన తుది పంచాంగం కావు.";
      $("dataStatus").textContent = "రిఫరెన్స్ డేటా";
    } else {
      ["paksha","tithi","nakshatra","yoga","karana","sunrise","sunset","rahu","yamaganda","gulika"].forEach(id => set(id, "డేటా అందుబాటులో లేదు"));
      $("festivalValue").textContent = "ఈ తేదీకి ధృవీకరించిన పండుగ సమాచారం అందుబాటులో లేదు.";
      $("dataStatus").textContent = is2027 && !isHyd ? "హైదరాబాద్ రిఫరెన్స్ మాత్రమే" : "డేటా పెండింగ్";
      $("dataMessage").textContent = !isHyd ? "ఈ రిఫరెన్స్ డేటా హైదరాబాద్‌కు మాత్రమే. ఇతర నగరాలకు స్థానిక పంచాంగ డేటా సిద్ధమైన తర్వాత చూపిస్తాం." : (!is2027 ? "ఈ రిఫరెన్స్ ఫైల్‌లో 2027 సంవత్సరం మాత్రమే ఉంది. డిసెంబర్ 2026 వివరాలు ఇంకా సిద్ధం కాలేదు." : "ఈ తేదీకి reference వివరాలు లోడ్ కాలేదు.");
    }
  }

  function renderCalendar() {
    $("monthTitle").textContent = monthsTe[shownMonth.getMonth()] + " " + shownMonth.getFullYear();
    $("prevMonth").disabled = shownMonth <= minMonth;
    $("nextMonth").disabled = shownMonth >= maxMonth;
    $("prevMonth").style.opacity = $("prevMonth").disabled ? ".35" : "1";
    $("nextMonth").style.opacity = $("nextMonth").disabled ? ".35" : "1";
    grid.replaceChildren();
    const firstDay = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), 1).getDay();
    const daysInMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth()+1, 0).getDate();
    for (let i=0;i<firstDay;i++) {
      const blank = document.createElement("span");
      blank.className = "blank";
      blank.setAttribute("aria-hidden","true");
      grid.appendChild(blank);
    }
    for (let day=1; day<=daysInMonth; day++) {
      const date = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), day);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = day;
      btn.setAttribute("aria-label", monthsTe[date.getMonth()] + " " + day + ", " + date.getFullYear());
      if (!inRange(date)) {
        btn.disabled = true;
        btn.style.opacity = ".28";
        btn.style.cursor = "not-allowed";
      }
      if (date.getDay()===0) btn.classList.add("sunday");
      if (sameDay(date,selectedDate)) {
        btn.classList.add("selected");
        btn.setAttribute("aria-pressed","true");
      }
      btn.addEventListener("click", () => {
        if (!inRange(date)) return;
        selectedDate = date;
        updateDetails();
        renderCalendar();
      });
      grid.appendChild(btn);
    }
  }

  $("prevMonth").addEventListener("click", () => {
    const d = new Date(shownMonth.getFullYear(),shownMonth.getMonth()-1,1);
    if (d >= minMonth) { shownMonth=d; renderCalendar(); }
  });
  $("nextMonth").addEventListener("click", () => {
    const d = new Date(shownMonth.getFullYear(),shownMonth.getMonth()+1,1);
    if (d <= maxMonth) { shownMonth=d; renderCalendar(); }
  });
  $("todayBtn").addEventListener("click", () => $("day").scrollIntoView({behavior:"smooth",block:"start"}));
  city.addEventListener("change", updateDetails);

  // Hero carousel
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = $("slideDots");
  let active = 0;
  function showSlide(index) {
    if (!slides.length) return;
    active = (index + slides.length) % slides.length;
    slides.forEach((s,i)=>s.classList.toggle("active",i===active));
    Array.from(dots.children).forEach((b,i)=>b.classList.toggle("active",i===active));
  }
  slides.forEach((_,i)=>{
    const b=document.createElement("button");
    b.type="button"; b.setAttribute("aria-label","చిత్రం "+(i+1));
    b.addEventListener("click",()=>showSlide(i));
    dots.appendChild(b);
  });
  $("prevSlide").addEventListener("click",()=>showSlide(active-1));
  $("nextSlide").addEventListener("click",()=>showSlide(active+1));
  showSlide(0);
  window.setInterval(()=>showSlide(active+1),6000);

  updateDetails();
  renderCalendar();
  loadReference();
})();