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
  const december2026 = {
    21:{paksha:"శుక్ల పక్షం",tithi:"ద్వాదశి • సాయంత్రం 5:36 వరకు",nakshatra:"భరణి • మధ్యాహ్నం 1:08 వరకు",yoga:"సిద్ధ • డిసెంబర్ 22 తెల్లవారుజామున 1:32 వరకు",karana:"బవ • ఉదయం 7:00 వరకు; బాలవ • సాయంత్రం 5:36 వరకు; కౌలవ తర్వాత",sunrise:"ఉదయం 6:41",sunset:"సాయంత్రం 5:47",rahu:"ఉదయం 8:05 – 9:28",yamaganda:"ఉదయం 10:51 – మధ్యాహ్నం 12:14",gulika:"మధ్యాహ్నం 1:37 – 3:01",festival:"మోక్షద ఏకాదశి పారణం • మత్స్య ద్వాదశి • సోమ ప్రదోష వ్రతం"},
    22:{paksha:"శుక్ల పక్షం",tithi:"త్రయోదశి • మధ్యాహ్నం 2:23 వరకు",nakshatra:"కృత్తిక • ఉదయం 10:45 వరకు",yoga:"సాధ్య • రాత్రి 9:32 వరకు",karana:"తైతుల • మధ్యాహ్నం 2:23 వరకు; గరజ • రాత్రి 12:37 వరకు",sunrise:"ఉదయం 6:42",sunset:"సాయంత్రం 5:48",rahu:"మధ్యాహ్నం 3:01 – 4:24",yamaganda:"ఉదయం 9:28 – 10:52",gulika:"మధ్యాహ్నం 12:15 – 1:38",festival:"హనుమాన్ జయంతి (కన్నడ సంప్రదాయం) • సంవత్సరంలో అతి తక్కువ పగటి సమయం"},
    23:{paksha:"శుక్ల పక్షం",tithi:"చతుర్దశి • ఉదయం 10:47 వరకు",nakshatra:"రోహిణి • ఉదయం 7:56 వరకు; మృగశిర తర్వాత",yoga:"శుభ • సాయంత్రం 5:15 వరకు",karana:"వణిజ • ఉదయం 10:47 వరకు; విష్టి • రాత్రి 8:53 వరకు; బవ తర్వాత",sunrise:"ఉదయం 6:42",sunset:"సాయంత్రం 5:48",rahu:"మధ్యాహ్నం 12:15 – 1:38",yamaganda:"ఉదయం 8:06 – 9:29",gulika:"ఉదయం 10:52 – మధ్యాహ్నం 12:15",festival:"దత్తాత్రేయ జయంతి • మార్గశిర పౌర్ణమి వ్రతం • అన్వాధానం"},
    24:{paksha:"శుక్ల పక్షం",tithi:"పౌర్ణమి • ఉదయం 6:57 వరకు; కృష్ణ పాడ్యమి తర్వాత",nakshatra:"ఆర్ద్ర • డిసెంబర్ 25 తెల్లవారుజామున 1:47 వరకు",yoga:"శుక్ల • మధ్యాహ్నం 12:51 వరకు; బ్రహ్మ తర్వాత",karana:"బవ • ఉదయం 6:57 వరకు; బాలవ • సాయంత్రం 5:01 వరకు; కౌలవ తర్వాత",sunrise:"ఉదయం 6:43",sunset:"సాయంత్రం 5:49",rahu:"మధ్యాహ్నం 1:39 – 3:02",yamaganda:"ఉదయం 6:43 – 8:06",gulika:"ఉదయం 9:29 – 10:53",festival:"మార్గశిర పౌర్ణమి • దత్తాత్రేయ జయంతి (పంచాంగ సూచన ప్రకారం 23వ తేదీతో కూడిన ఆచరణ)"},
    25:{paksha:"కృష్ణ పక్షం",tithi:"ద్వితీయ • రాత్రి 11:25 వరకు",nakshatra:"పునర్వసు • రాత్రి 10:50 వరకు",yoga:"బ్రహ్మ • ఉదయం 8:28 వరకు; వైధృతి తర్వాత",karana:"తైతుల • మధ్యాహ్నం 1:14 వరకు; గరజ • రాత్రి 11:25 వరకు",sunrise:"ఉదయం 6:43",sunset:"సాయంత్రం 5:49",rahu:"ఉదయం 10:53 – మధ్యాహ్నం 12:16",yamaganda:"మధ్యాహ్నం 3:03 – 4:26",gulika:"ఉదయం 8:07 – 9:30",festival:"పౌష మాస ప్రారంభం (ఉత్తర భారత పూర్ణిమాంత పద్ధతి)"},
    26:{paksha:"కృష్ణ పక్షం",tithi:"తదియ • రాత్రి 8:04 వరకు",nakshatra:"పుష్యమి • రాత్రి 8:12 వరకు",yoga:"వైధృతి • డిసెంబర్ 27 అర్ధరాత్రి 12:22 వరకు",karana:"వణిజ • ఉదయం 9:42 వరకు; విష్టి • రాత్రి 8:04 వరకు; బవ తర్వాత",sunrise:"ఉదయం 6:44",sunset:"సాయంత్రం 5:50",rahu:"ఉదయం 9:30 – 10:54",yamaganda:"మధ్యాహ్నం 1:40 – 3:03",gulika:"ఉదయం 6:44 – 8:07",festival:"అఖురథ సంకష్టి • భద్ర • గండమూలం"},
    27:{paksha:"కృష్ణ పక్షం",tithi:"చవితి • సాయంత్రం 5:12 వరకు",nakshatra:"ఆశ్లేష • సాయంత్రం 6:04 వరకు",yoga:"విష్కంభ • రాత్రి 8:53 వరకు",karana:"బాలవ • సాయంత్రం 5:12 వరకు; కౌలవ • డిసెంబర్ 28 తెల్లవారుజామున 4:00 వరకు",sunrise:"ఉదయం 6:44",sunset:"సాయంత్రం 5:50",rahu:"సాయంత్రం 4:27 – 5:50",yamaganda:"మధ్యాహ్నం 12:17 – 1:40",gulika:"మధ్యాహ్నం 3:04 – 4:27",festival:"మండల పూజ • గండమూలం"},
    28:{paksha:"కృష్ణ పక్షం",tithi:"పంచమి • మధ్యాహ్నం 2:57 వరకు",nakshatra:"మఖ • సాయంత్రం 4:32 వరకు",yoga:"ప్రీతి • సాయంత్రం 5:55 వరకు",karana:"తైతుల • మధ్యాహ్నం 2:57 వరకు; గరజ • డిసెంబర్ 29 తెల్లవారుజామున 2:05 వరకు",sunrise:"ఉదయం 6:45",sunset:"సాయంత్రం 5:51",rahu:"ఉదయం 8:08 – 9:31",yamaganda:"ఉదయం 10:54 – మధ్యాహ్నం 12:18",gulika:"మధ్యాహ్నం 1:41 – 3:04",festival:"గండమూలం • రవి యోగం"},
    29:{paksha:"కృష్ణ పక్షం",tithi:"షష్ఠి • మధ్యాహ్నం 1:24 వరకు",nakshatra:"పుబ్బ • సాయంత్రం 3:43 వరకు",yoga:"ఆయుష్మాన్ • సాయంత్రం 3:30 వరకు",karana:"వణిజ • మధ్యాహ్నం 1:24 వరకు; విష్టి • డిసెంబర్ 30 అర్ధరాత్రి 12:54 వరకు",sunrise:"ఉదయం 6:45",sunset:"సాయంత్రం 5:51",rahu:"మధ్యాహ్నం 3:05 – 4:28",yamaganda:"ఉదయం 9:32 – 10:55",gulika:"మధ్యాహ్నం 12:18 – 1:41",festival:"భద్ర • త్రిపుష్కర యోగం • రవి యోగం"},
    30:{paksha:"కృష్ణ పక్షం",tithi:"సప్తమి • మధ్యాహ్నం 12:36 వరకు",nakshatra:"ఉత్తర • సాయంత్రం 3:36 వరకు",yoga:"సౌభాగ్య • మధ్యాహ్నం 1:41 వరకు",karana:"బవ • మధ్యాహ్నం 12:36 వరకు; బాలవ • డిసెంబర్ 31 అర్ధరాత్రి 12:28 వరకు",sunrise:"ఉదయం 6:46",sunset:"సాయంత్రం 5:52",rahu:"మధ్యాహ్నం 12:19 – 1:42",yamaganda:"ఉదయం 8:09 – 9:32",gulika:"ఉదయం 10:55 – మధ్యాహ్నం 12:19",festival:"కాలాష్టమి • మాసిక కృష్ణ జన్మాష్టమి • సర్వార్థ సిద్ధి యోగం"},
    31:{paksha:"కృష్ణ పక్షం",tithi:"అష్టమి • మధ్యాహ్నం 12:32 వరకు",nakshatra:"హస్త • సాయంత్రం 4:13 వరకు",yoga:"శోభన • మధ్యాహ్నం 12:26 వరకు",karana:"కౌలవ • మధ్యాహ్నం 12:32 వరకు; తైతుల • జనవరి 1 అర్ధరాత్రి 12:46 వరకు",sunrise:"ఉదయం 6:46",sunset:"సాయంత్రం 5:52",rahu:"మధ్యాహ్నం 1:42 – 3:06",yamaganda:"ఉదయం 6:46 – 8:09",gulika:"ఉదయం 9:33 – 10:56",festival:"గండమూలం / ఆడల యోగం"}
  };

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
    const decOther = d.getFullYear()===2026 && d.getMonth()===11 && d.getDate()>=21 && d.getDate()<=31 && isHyd ? december2026[d.getDate()] : null;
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
    } else if (decOther) {
      ["paksha","tithi","nakshatra","yoga","karana","sunrise","sunset","rahu","yamaganda","gulika"].forEach(id => set(id, decOther[id]));
      $("festivalValue").textContent = decOther.festival;
      $("dataMessage").textContent = "డిసెంబర్ " + d.getDate() + ", 2026 హైదరాబాద్ పంచాంగం Drik Panchang రోజువారీ వివరాల ఆధారంగా చేర్చబడింది. అన్ని సమయాలు IST. ప్రచురణకు ముందు స్థానిక పంచాంగకర్తతో ముఖ్యమైన వ్రత తేదీలను ధృవీకరించండి.";
      $("dataStatus").textContent = "Drik Panchang ఆధారం";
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