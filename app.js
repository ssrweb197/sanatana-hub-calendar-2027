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
  const january2027 = {
    1:["అతిగండ • 11:44 AM; సుకర్మ తర్వాత","6:47 AM","5:51 PM","10:56 AM – 12:19 PM",""],
    2:["సుకర్మ • 11:29 AM; ధృతి తర్వాత","6:47 AM","5:52 PM","9:33 AM – 10:56 AM",""],
    3:["ధృతి • 11:37 AM; శూల తర్వాత","6:48 AM","5:52 PM","4:29 PM – 5:52 PM","సఫల ఏకాదశి"],
    4:["శూల • 12:04 PM; గండ తర్వాత","6:48 AM","5:53 PM","8:11 AM – 9:34 AM",""],
    5:["గండ • 12:43 PM; వృద్ధి తర్వాత","6:48 AM","5:53 PM","3:07 PM – 4:30 PM","ప్రదోష వ్రతం • మాస శివరాత్రి"],
    6:["వృద్ధి • 1:32 PM; ధ్రువ తర్వాత","6:48 AM","5:54 PM","12:21 PM – 1:44 PM",""],
    7:["ధ్రువ • 2:26 PM; వ్యాఘాత తర్వాత","6:49 AM","5:55 PM","1:45 PM – 3:08 PM","మార్గశిర అమావాస్య"],
    8:["వ్యాఘాత • 3:22 PM; హర్షణ తర్వాత","6:49 AM","5:55 PM","10:59 AM – 12:22 PM","పుష్య మాస ప్రారంభం"],
    9:["హర్షణ • 4:16 PM; వజ్ర తర్వాత","6:49 AM","5:56 PM","9:36 AM – 10:59 AM",""],
    10:["వజ్ర • 5:03 PM; సిద్ధి తర్వాత","6:49 AM","5:56 PM","4:33 PM – 5:56 PM",""],
    11:["సిద్ధి • 5:39 PM; వ్యతీపాత తర్వాత","6:50 AM","5:57 PM","8:13 AM – 9:36 AM",""],
    12:["వ్యతీపాత • 5:58 PM; వరీయాన్ తర్వాత","6:50 AM","5:58 PM","3:11 PM – 4:34 PM",""],
    13:["వరీయాన్ • 5:54 PM; పరిఘ తర్వాత","6:50 AM","5:58 PM","12:24 PM – 1:48 PM","స్కంద షష్ఠి"],
    14:["పరిఘ • 5:22 PM; శివ తర్వాత","6:50 AM","5:59 PM","1:48 PM – 3:12 PM","భోగి"],
    15:["శివ • 4:18 PM; సిద్ధ తర్వాత","6:50 AM","6:00 PM","11:01 AM – 12:25 PM","మకర సంక్రాంతి • ఉత్తరాయణం"],
    16:["సిద్ధ • 2:39 PM; సాధ్య తర్వాత","6:50 AM","6:00 PM","9:38 AM – 11:01 AM","కనుమ"],
    17:["సాధ్య • 12:24 PM; శుభ తర్వాత","6:50 AM","6:01 PM","4:37 PM – 6:01 PM","ముక్కనుమ"],
    18:["శుభ • 9:34 AM; శుక్ల తర్వాత","6:50 AM","6:01 PM","8:14 AM – 9:38 AM","పుష్య పుత్రద ఏకాదశి"],
    19:["శుక్ల • 6:13 AM; బ్రహ్మ తర్వాత","6:50 AM","6:02 PM","3:14 PM – 4:38 PM","వైష్ణవ ఏకాదశి ఆచరణ"],
    20:["ఇంద్ర • 10:23 PM; వైధృతి తర్వాత","6:50 AM","6:03 PM","12:26 PM – 1:50 PM","ప్రదోష వ్రతం"],
    21:["వైధృతి • 6:08 PM; విష్కంభ తర్వాత","6:50 AM","6:03 PM","1:51 PM – 3:15 PM",""],
    22:["విష్కంభ • 1:51 PM; ప్రీతి తర్వాత","6:50 AM","6:04 PM","11:03 AM – 12:27 PM","పుష్య పౌర్ణమి"],
    23:["ప్రీతి • 9:38 AM; ఆయుష్మాన్ తర్వాత","6:50 AM","6:04 PM","9:39 AM – 11:03 AM",""],
    24:["సౌభాగ్య • 2:03 AM (జనవరి 25); శోభన తర్వాత","6:50 AM","6:05 PM","4:41 PM – 6:05 PM",""],
    25:["శోభన • 10:54 PM; అతిగండ తర్వాత","6:50 AM","6:06 PM","8:14 AM – 9:39 AM","సంకష్టి చతుర్థి"],
    26:["అతిగండ • 8:18 PM; సుకర్మ తర్వాత","6:50 AM","6:06 PM","3:17 PM – 4:42 PM",""],
    27:["సుకర్మ • 6:19 PM; ధృతి తర్వాత","6:50 AM","6:07 PM","12:28 PM – 1:53 PM",""],
    28:["ధృతి • 4:58 PM; శూల తర్వాత","6:50 AM","6:07 PM","1:53 PM – 3:18 PM",""],
    29:["శూల • 4:14 PM; గండ తర్వాత","6:49 AM","6:08 PM","11:04 AM – 12:29 PM",""],
    30:["గండ • 4:02 PM; వృద్ధి తర్వాత","6:49 AM","6:08 PM","9:39 AM – 11:04 AM",""],
    31:["వృద్ధి • 4:19 PM; ధ్రువ తర్వాత","6:49 AM","6:09 PM","4:44 PM – 6:09 PM",""]
  };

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
  // Hyderabad daytime periods calculated from daily sunrise/sunset (NOAA solar equations).
  // Latitude/longitude are approximate city-centre coordinates; all displayed times are IST.
  function getHyderabadDayPeriods(date) {
    const lat = 17.3850 * Math.PI / 180;
    const lon = 78.4867; // east-positive
    const doy = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 86400000);
    const g = 2 * Math.PI / 365 * (doy - 1);
    const eq = 229.18 * (0.000075 + 0.001868*Math.cos(g) - 0.032077*Math.sin(g) - 0.014615*Math.cos(2*g) - 0.040849*Math.sin(2*g));
    const dec = 0.006918 - 0.399912*Math.cos(g) + 0.070257*Math.sin(g) - 0.006758*Math.cos(2*g) + 0.000907*Math.sin(2*g) - 0.002697*Math.cos(3*g) + 0.00148*Math.sin(3*g);
    const cosH = Math.cos(90.833*Math.PI/180)/(Math.cos(lat)*Math.cos(dec)) - Math.tan(lat)*Math.tan(dec);
    const ha = Math.acos(Math.max(-1, Math.min(1, cosH))) * 180/Math.PI;
    const sunrise = 720 - 4*(lon + ha) - eq + 330;
    const sunset = 720 - 4*(lon - ha) - eq + 330;
    const part = (sunset - sunrise) / 8;
    const yamaPart = [5,4,3,2,1,7,6][date.getDay()];
    const gulikaPart = [7,6,5,4,3,2,1][date.getDay()];
    const fmt = n => {
      n = Math.round(n) % 1440;
      const h24 = Math.floor(n / 60), m = n % 60;
      const ap = h24 < 12 ? "AM" : "PM";
      const h = h24 % 12 || 12;
      return h + ":" + String(m).padStart(2,"0") + " " + ap;
    };
    const range = p => fmt(sunrise + (p-1)*part) + " – " + fmt(sunrise + p*part);
    return { sunrise: fmt(sunrise), sunset: fmt(sunset), yamaganda: range(yamaPart), gulika: range(gulikaPart) };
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
    const jan = d.getFullYear()===2027 && d.getMonth()===0 && isHyd ? january2027[d.getDate()] : null;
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
    } else if (is2027 && isHyd) {
      const periods = getHyderabadDayPeriods(d);
      if (r) {
        set("paksha", r.paksha === "K" ? "కృష్ణ పక్షం" : "శుక్ల పక్షం");
        set("tithi", (tithiTe[r.tithi] || r.tithi || "—") + (r.tEnd ? " • ముగింపు " + r.tEnd : ""));
        set("nakshatra", (nakTe[r.nak.replace(/ /g,"_")] || r.nak || "—") + (r.nEnd ? " • ముగింపు " + r.nEnd : ""));
      } else {
        set("paksha", "రిఫరెన్స్ డేటా పెండింగ్");
        set("tithi", "రిఫరెన్స్ డేటా పెండింగ్");
        set("nakshatra", "రిఫరెన్స్ డేటా పెండింగ్");
      }
      if (jan) {
        set("yoga", jan[0]); set("sunrise", jan[1]); set("sunset", jan[2]); set("rahu", jan[3]);
        set("karana", "ఈ reference sheetలో లేదు");
      } else {
        set("sunrise", "సుమారు " + periods.sunrise);
        set("sunset", "సుమారు " + periods.sunset);
        set("yamaganda", periods.yamaganda); set("gulika", periods.gulika);
      }
      set("yamaganda", periods.yamaganda); set("gulika", periods.gulika);
      $("festivalValue").textContent = (jan && jan[4]) || (r && r.notes) || "ప్రత్యేక పండుగ / వ్రతం నమోదు లేదు";
      $("dataMessage").textContent = "యమగండం, గుళిక కాలం హైదరాబాద్‌కు NOAA సూర్యోదయ–సూర్యాస్తమయ గణన ఆధారంగా అంచనా లెక్కలు. మిగతా పంచాంగ వివరాలు reference dataset ఆధారంగా; తుది పంచాంగంగా పరిగణించవద్దు.";
      $("dataStatus").textContent = "కాలాలు గణన ఆధారితం • పరిశీలన అవసరం";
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

  // Progressive Web App installation support
  const installButton = $("installBtn");
  let deferredInstallPrompt = null;
  const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (installButton) {
    if (isStandalone()) installButton.hidden = true;
    window.addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      deferredInstallPrompt = event;
      installButton.hidden = false;
    });
    installButton.addEventListener("click", async () => {
      if (!deferredInstallPrompt) {
        alert("To install, open your browser menu and choose 'Add to Home screen' or 'Install app'.");
        return;
      }
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installButton.hidden = true;
    });
    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      installButton.hidden = true;
    });
  }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }

  updateDetails();
  renderCalendar();
  loadReference();
})();