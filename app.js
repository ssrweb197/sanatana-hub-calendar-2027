(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const monthsTe = ["జనవరి","ఫిబ్రవరి","మార్చి","ఏప్రిల్","మే","జూన్","జూలై","ఆగస్టు","సెప్టెంబర్","అక్టోబర్","నవంబర్","డిసెంబర్"];
  const weekdaysTe = ["ఆదివారం","సోమవారం","మంగళవారం","బుధవారం","గురువారం","శుక్రవారం","శనివారం"];
  const monthsEn = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const weekdaysEn = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  let language = "te";
  const minMonth = new Date(2026, 11, 1);
  const maxMonth = new Date(2027, 11, 1);
  const getIndiaToday = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    const part = type => Number(parts.find(x => x.type === type).value);
    return new Date(part("year"), part("month") - 1, part("day"));
  };
  const firstSupportedDate = new Date(2026, 11, 1);
  const lastSupportedDate = new Date(2027, 11, 31);
  const clampSupportedDate = date => date < firstSupportedDate ? firstSupportedDate : date > lastSupportedDate ? lastSupportedDate : date;
  const dateFromUrl = (() => {
    const params = new URLSearchParams(window.location.search); if (params.get("shared") !== "1") return null; const raw = params.get("date");
    if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
    const [y,m,d] = raw.split("-").map(Number);
    const parsed = new Date(y,m-1,d);
    return parsed.getFullYear()===y && parsed.getMonth()===m-1 && parsed.getDate()===d && inSupportedRange(parsed) ? parsed : null;
  })();
  function inSupportedRange(date) { return date >= new Date(2026,11,1) && date <= new Date(2027,11,31); }
  let selectedDate = dateFromUrl || clampSupportedDate(getIndiaToday());
  let shownMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  const dateUrl = date => `${window.location.origin}${window.location.pathname}?date=${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
  function syncDateUrl() {
    // Keep shared ?date= links for the first page load only. After selection,
    // clean the address bar so a yesterday's selected date cannot become
    // tomorrow's default when the visitor reopens the calendar.
    const cleanUrl = window.location.pathname + window.location.hash;
    window.history.replaceState({}, "", cleanUrl);
  }
  const city = $("citySelect");
  if (city && !city.value) city.value = "Hyderabad";
  const grid = $("daysGrid");
  const languageSelect = $("languageSelect");

  const sameDay = (a,b) => a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();
  const inRange = d => d >= new Date(2026,11,1) && d <= new Date(2027,11,31);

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

  const januaryPanchangDetails = {
  1:{paksha:"కృష్ణ పక్షం",tithi:"నవమి • మధ్యాహ్నం 1:10 వరకు",nakshatra:"చిత్త • సాయంత్రం 5:29 వరకు",rahu:"ఉదయం 10:56 – మధ్యాహ్నం 12:20",varjyam:"రాత్రి 11:31 – 1:14",amrita:"ఉదయం 10:45 – మధ్యాహ్నం 12:26",festival:"నూతన సంవత్సరం"},
  2:{paksha:"కృష్ణ పక్షం",tithi:"దశమి • మధ్యాహ్నం 2:24 వరకు",nakshatra:"స్వాతి • రాత్రి 7:19 వరకు",rahu:"ఉదయం 9:33 – 10:57",varjyam:"రాత్రి 1:27 – తెల్లవారుజామున 3:13",amrita:"ఉదయం 9:51 – 11:34",festival:""},
  3:{paksha:"కృష్ణ పక్షం",tithi:"ఏకాదశి • సాయంత్రం 4:08 వరకు",nakshatra:"విశాఖ • రాత్రి 9:37 వరకు",rahu:"సాయంత్రం 4:31 – 5:54",varjyam:"రాత్రి 2:03 – తెల్లవారుజామున 3:50",amrita:"ఉదయం 11:58 – మధ్యాహ్నం 1:43",festival:"సఫల ఏకాదశి"},
  4:{paksha:"కృష్ణ పక్షం",tithi:"ద్వాదశి • సాయంత్రం 6:16 వరకు",nakshatra:"అనూరాధ • రాత్రి 12:15 వరకు",rahu:"ఉదయం 8:11 – 9:34",varjyam:"ఉదయం 6:31 – 8:18",amrita:"మధ్యాహ్నం 12:42 – 2:29",festival:""},
  5:{paksha:"కృష్ణ పక్షం",tithi:"త్రయోదశి • రాత్రి 8:40 వరకు",nakshatra:"జ్యేష్ఠ • తెల్లవారుజామున 3:07 వరకు",rahu:"మధ్యాహ్నం 3:08 – సాయంత్రం 4:32",varjyam:"తెల్లవారుజామున 4:20 – 6:08",amrita:"",festival:"ప్రదోష వ్రతం"},
  6:{paksha:"కృష్ణ పక్షం",tithi:"చతుర్దశి • రాత్రి 11:14 వరకు",nakshatra:"మూల • ఉదయం 6:08 వరకు",rahu:"మధ్యాహ్నం 12:22 – 1:45",varjyam:"మధ్యాహ్నం 12:07 – 1:55; తెల్లవారుజామున 4:20 – 6:08",amrita:"రాత్రి 10:56 – 12:44",festival:"మాస శివరాత్రి"},
  7:{paksha:"కృష్ణ పక్షం",tithi:"అమావాస్య • రాత్రి 1:54 వరకు",nakshatra:"పూర్వాషాఢ • ఉదయం 9:13 వరకు",rahu:"మధ్యాహ్నం 1:46 – 3:09",varjyam:"సాయంత్రం 4:58 – 6:46",amrita:"తెల్లవారుజామున 3:48 – 5:36",festival:"అమావాస్య"},
  8:{paksha:"శుక్ల పక్షం",tithi:"పాడ్యమి • తెల్లవారుజామున 4:34 వరకు",nakshatra:"పూర్వాషాఢ • ఉదయం 9:13 వరకు",rahu:"ఉదయం 10:59 – మధ్యాహ్నం 12:23",varjyam:"సాయంత్రం 6:14 – రాత్రి 8:02",amrita:"తెల్లవారుజామున 5:03 – ఉదయం 6:51",festival:""},
  9:{paksha:"శుక్ల పక్షం",tithi:"విదియ • ఉదయం 7:07 వరకు (10వ తేదీ)",nakshatra:"ఉత్తరాషాఢ • మధ్యాహ్నం 12:16 వరకు",rahu:"ఉదయం 9:36 – 10:59",varjyam:"సాయంత్రం 4:45 – 6:33",amrita:"తెల్లవారుజామున 3:31 – 5:19",festival:""},
  10:{paksha:"శుక్ల పక్షం",tithi:"విదియ • ఉదయం 7:07 వరకు",nakshatra:"శ్రవణం • మధ్యాహ్నం 3:12 వరకు",rahu:"సాయంత్రం 4:35 – 5:58",varjyam:"రాత్రి 7:39 – 9:25",amrita:"ఉదయం 6:19 – 8:06",festival:""},
  11:{paksha:"శుక్ల పక్షం",tithi:"తదియ • ఉదయం 9:28 వరకు",nakshatra:"ధనిష్ఠ • సాయంత్రం 5:53 వరకు",rahu:"ఉదయం 8:13 – 9:36",varjyam:"రాత్రి 1:47 – తెల్లవారుజామున 3:33",amrita:"",festival:""},
  12:{paksha:"శుక్ల పక్షం",tithi:"చవితి • ఉదయం 11:29 వరకు",nakshatra:"శతభిషం • రాత్రి 8:14 వరకు",rahu:"మధ్యాహ్నం 3:12 – సాయంత్రం 4:36",varjyam:"తెల్లవారుజామున 3:07 – 4:50",amrita:"మధ్యాహ్నం 12:20 – 2:05",festival:""},
  13:{paksha:"శుక్ల పక్షం",tithi:"పంచమి • మధ్యాహ్నం 1:02 వరకు",nakshatra:"పూర్వాభాద్ర • రాత్రి 10:04 వరకు",rahu:"మధ్యాహ్నం 12:25 – 1:49",varjyam:"",amrita:"మధ్యాహ్నం 1:27 – 3:11",festival:""},
  14:{paksha:"శుక్ల పక్షం",tithi:"షష్ఠి • మధ్యాహ్నం 1:59 వరకు",nakshatra:"ఉత్తరాభాద్ర • రాత్రి 11:19 వరకు",rahu:"మధ్యాహ్నం 1:49 – 3:13",varjyam:"ఉదయం 8:10 – 9:51",amrita:"సాయంత్రం 6:16 – రాత్రి 7:57",festival:"భోగి పండుగ"},
  15:{paksha:"శుక్ల పక్షం",tithi:"సప్తమి • మధ్యాహ్నం 2:13 వరకు",nakshatra:"రేవతి • రాత్రి 11:51 వరకు",rahu:"ఉదయం 11:01 – మధ్యాహ్నం 12:25",varjyam:"ఉదయం 11:35 – మధ్యాహ్నం 1:13",amrita:"",festival:"మకర సంక్రాంతి"},
  16:{paksha:"శుక్ల పక్షం",tithi:"అష్టమి • మధ్యాహ్నం 1:43 వరకు",nakshatra:"అశ్విని • రాత్రి 11:38 వరకు",rahu:"ఉదయం 9:38 – 11:02",varjyam:"రాత్రి 7:41 – 9:16",amrita:"రాత్రి 9:24 – 11:02",festival:"కనుమ పండుగ"},
  17:{paksha:"శుక్ల పక్షం",tithi:"నవమి • మధ్యాహ్నం 12:27 వరకు",nakshatra:"భరణి • రాత్రి 10:42 వరకు",rahu:"సాయంత్రం 4:39 – 6:03",varjyam:"ఉదయం 8:52 – 10:24",amrita:"సాయంత్రం 6:05 – రాత్రి 7:38",festival:"ముక్కనుమ"},
  18:{paksha:"శుక్ల పక్షం",tithi:"దశమి • ఉదయం 10:27 వరకు",nakshatra:"కృత్తిక • రాత్రి 9:05 వరకు",rahu:"ఉదయం 8:14 – 9:38",varjyam:"ఉదయం 9:54 – 11:23",amrita:"సాయంత్రం 6:51 – రాత్రి 8:20",festival:"పుత్రద ఏకాదశి"},
  19:{paksha:"శుక్ల పక్షం",tithi:"ఏకాదశి • ఉదయం 7:49 వరకు; ద్వాదశి తెల్లవారుజామున 4:41 వరకు",nakshatra:"రోహిణి • సాయంత్రం 6:54 వరకు",rahu:"మధ్యాహ్నం 3:15 – సాయంత్రం 4:40",varjyam:"ఉదయం 11:38 – మధ్యాహ్నం 1:05; రాత్రి 11:53 – 1:19",amrita:"సాయంత్రం 4:00 – 5:27",festival:""},
  20:{paksha:"శుక్ల పక్షం",tithi:"త్రయోదశి • రాత్రి 1:12 వరకు",nakshatra:"మృగశిర • సాయంత్రం 4:17 వరకు",rahu:"మధ్యాహ్నం 12:27 – 1:51",varjyam:"రాత్రి 11:40 – 1:05",amrita:"ఉదయం 8:27 – 9:52; తెల్లవారుజామున 4:36 – ఉదయం 6:00",festival:"ప్రదోష వ్రతం"},
  21:{paksha:"శుక్ల పక్షం",tithi:"చతుర్దశి • రాత్రి 9:30 వరకు",nakshatra:"ఆర్ద్ర • మధ్యాహ్నం 1:24 వరకు",rahu:"మధ్యాహ్నం 1:52 – 3:16",varjyam:"ఉదయం 11:54 – మధ్యాహ్నం 1:18",amrita:"",festival:""},
  22:{paksha:"శుక్ల పక్షం",tithi:"పౌర్ణమి • సాయంత్రం 5:47 వరకు",nakshatra:"పునర్వసు • ఉదయం 10:25 వరకు",rahu:"ఉదయం 11:03 – మధ్యాహ్నం 12:28",varjyam:"",amrita:"ఉదయం 8:19 – 9:43; రాత్రి 1:53 – 3:18",festival:"పౌర్ణమి"},
  23:{paksha:"కృష్ణ పక్షం",tithi:"పాడ్యమి • మధ్యాహ్నం 2:13 వరకు",nakshatra:"పుష్యమి • ఉదయం 7:31 వరకు; ఆశ్లేష తెల్లవారుజామున 4:53 వరకు",rahu:"ఉదయం 9:39 – 11:03",varjyam:"సాయంత్రం 6:55 – రాత్రి 8:20",amrita:"తెల్లవారుజామున 3:28 – 4:53",festival:""},
  24:{paksha:"కృష్ణ పక్షం",tithi:"విదియ • ఉదయం 10:57 వరకు",nakshatra:"మఖ • రాత్రి 2:41 వరకు",rahu:"సాయంత్రం 4:42 – 6:07",varjyam:"మధ్యాహ్నం 3:47 – సాయంత్రం 5:14",amrita:"రాత్రి 12:30 – 1:57",festival:""},
  25:{paksha:"కృష్ణ పక్షం",tithi:"తదియ • ఉదయం 8:10 వరకు; చవితి ఉదయం 6:00 వరకు",nakshatra:"పుబ్బ • రాత్రి 1:03 వరకు",rahu:"ఉదయం 8:14 – 9:39",varjyam:"ఉదయం 10:08 – 11:38",amrita:"రాత్రి 7:05 – 8:34",festival:"సంకష్టహర చతుర్థి"},
  26:{paksha:"కృష్ణ పక్షం",tithi:"పంచమి • తెల్లవారుజామున 4:33 వరకు",nakshatra:"ఉత్తర • రాత్రి 12:06 వరకు",rahu:"మధ్యాహ్నం 3:18 – సాయంత్రం 4:43",varjyam:"ఉదయం 7:58 – 9:30",amrita:"సాయంత్రం 5:11 – 6:44",festival:"గణతంత్ర దినోత్సవం"},
  27:{paksha:"కృష్ణ పక్షం",tithi:"షష్ఠి • తెల్లవారుజామున 3:54 వరకు",nakshatra:"హస్త • రాత్రి 11:56 వరకు",rahu:"మధ్యాహ్నం 12:29 – 1:54",varjyam:"ఉదయం 8:27 – 10:02",amrita:"సాయంత్రం 5:58 – రాత్రి 7:34",festival:""},
  28:{paksha:"కృష్ణ పక్షం",tithi:"సప్తమి • తెల్లవారుజామున 4:03 వరకు",nakshatra:"చిత్త • రాత్రి 12:32 వరకు",rahu:"మధ్యాహ్నం 1:54 – 3:19",varjyam:"ఉదయం 8:08 – 9:46; ఉదయం 6:28 – 8:09 (తదుపరి భాగం)",amrita:"సాయంత్రం 5:59 – 7:37",festival:""},
  29:{paksha:"కృష్ణ పక్షం",tithi:"అష్టమి • తెల్లవారుజామున 4:58 వరకు",nakshatra:"స్వాతి • రాత్రి 1:54 వరకు",rahu:"ఉదయం 11:04 – మధ్యాహ్నం 12:29",varjyam:"",amrita:"",festival:""},
  30:{paksha:"కృష్ణ పక్షం",tithi:"నవమి • ఉదయం 6:34 వరకు",nakshatra:"విశాఖ • తెల్లవారుజామున 3:55 వరకు",rahu:"ఉదయం 9:39 – 11:04",varjyam:"ఉదయం 7:58 – 9:42",amrita:"సాయంత్రం 6:23 – రాత్రి 8:07",festival:""},
  31:{paksha:"కృష్ణ పక్షం",tithi:"దశమి • ఉదయం 8:41 వరకు (ఫిబ్రవరి 1)",nakshatra:"అనూరాధ • ఉదయం 6:28 వరకు",rahu:"సాయంత్రం 4:45 – 6:11",varjyam:"ఉదయం 8:21 – 10:07",amrita:"సాయంత్రం 6:58 – రాత్రి 8:44",festival:""}
};

  const december2026 = {
    21:{paksha:"శుక్ల పక్షం",tithi:"ద్వాదశి • సాయంత్రం 5:36 వరకు",nakshatra:"భరణి • మధ్యాహ్నం 1:08 వరకు",yoga:"సిద్ధ • డిసెంబర్ 22 తెల్లవారుజామున 1:32 వరకు",karana:"బవ • ఉదయం 7:00 వరకు; బాలవ • సాయంత్రం 5:36 వరకు; కౌలవ తర్వాత",sunrise:"ఉదయం 6:41",sunset:"సాయంత్రం 5:47",rahu:"ఉదయం 8:05 – 9:28",yamaganda:"ఉదయం 10:51 – మధ్యాహ్నం 12:14",gulika:"మధ్యాహ్నం 1:37 – 3:01",festival:"మోక్షద ఏకాదశి పారణం • మత్స్య ద్వాదశి • సోమ ప్రదోష వ్రతం"},
    22:{paksha:"శుక్ల పక్షం",tithi:"త్రయోదశి • మధ్యాహ్నం 2:23 వరకు",nakshatra:"కృత్తిక • ఉదయం 10:45 వరకు",yoga:"సాధ్య • రాత్రి 9:32 వరకు",karana:"తైతుల • మధ్యాహ్నం 2:23 వరకు; గరజ • రాత్రి 12:37 వరకు",sunrise:"ఉదయం 6:42",sunset:"సాయంత్రం 5:48",rahu:"మధ్యాహ్నం 3:01 – 4:24",yamaganda:"ఉదయం 9:28 – 10:52",gulika:"మధ్యాహ్నం 12:15 – 1:38",festival:"హనుమాన్ జయంతి (కన్నడ సంప్రదాయం) • సంవత్సరంలో అతి తక్కువ పగటి సమయం"},
    23:{paksha:"శుక్ల పక్షం",tithi:"చతుర్దశి • ఉదయం 10:47 వరకు",nakshatra:"రోహిణి • ఉదయం 7:56 వరకు; మృగశిర తర్వాత",yoga:"శుభ • సాయంత్రం 5:15 వరకు",karana:"వణిజ • ఉదయం 10:47 వరకు; విష్టి • రాత్రి 8:53 వరకు; బవ తర్వాత",sunrise:"ఉదయం 6:42",sunset:"సాయంత్రం 5:48",rahu:"మధ్యాహ్నం 12:15 – 1:38",yamaganda:"ఉదయం 8:06 – 9:29",gulika:"ఉదయం 10:52 – మధ్యాహ్నం 12:15",festival:"దత్తాత్రేయ జయంతి • మార్గశిర పౌర్ణమి వ్రతం • అన్వాధానం"},
    24:{paksha:"శుక్ల పక్షం",tithi:"పౌర్ణమి • ఉదయం 6:57 వరకు; కృష్ణ పాడ్యమి తర్వాత",nakshatra:"ఆర్ద్ర • డిసెంబర్ 25 తెల్లవారుజామున 1:47 వరకు",yoga:"శుక్ల • మధ్యాహ్నం 12:51 వరకు; బ్రహ్మ తర్వాత",karana:"బవ • ఉదయం 6:57 వరకు; బాలవ • సాయంత్రం 5:01 వరకు; కౌలవ తర్వాత",sunrise:"ఉదయం 6:43",sunset:"సాయంత్రం 5:49",rahu:"మధ్యాహ్నం 1:39 – 3:02",yamaganda:"ఉదయం 6:43 – 8:06",gulika:"ఉదయం 9:29 – 10:53",festival:"మార్గశిర పౌర్ణమి"},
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
      // Prefer the dedicated March–December 2027 dataset; keep the legacy 2026 fallback.
      const b64 = window.PANCHANG_2027_DETAILS_GZIP_B64 || window.PANCHANG_GZIP_B64;
      if (!b64 || !("DecompressionStream" in window)) return;
      const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).json()
        .then(payload => {
          const rows = Array.isArray(payload) ? payload : (Array.isArray(payload.rows) ? payload.rows : []);
          if (!rows.length) throw new Error("Panchang reference data has an unexpected format");
          referenceRows = rows;
          referenceReady = true;
          updateDetails();
          renderCalendar();
        })
        .catch(error => console.error("SANATANA HUB Panchang data could not be loaded:", error));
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
    $("selectedFullDate").textContent = (language === "en" ? monthsEn[d.getMonth()] : monthsTe[d.getMonth()]) + " " + d.getDate() + ", " + d.getFullYear();
    $("weekday").textContent = (language === "en" ? weekdaysEn[d.getDay()] : weekdaysTe[d.getDay()]);
    const is2027 = d.getFullYear() === 2027;
    const cityValue = city && city.value ? String(city.value).trim().toLowerCase() : "hyderabad"; const isHyd = cityValue === "hyderabad" || cityValue === "hyderabad, telangana";
    const dec19 = d.getFullYear()===2026 && d.getMonth()===11 && d.getDate()===19 && isHyd;
    const dec20 = d.getFullYear()===2026 && d.getMonth()===11 && d.getDate()===20 && isHyd;
    const decRow = d.getFullYear()===2026 && d.getMonth()===11 && isHyd && Array.isArray(window.PANCHANG_2026_ROWS) ? window.PANCHANG_2026_ROWS.find(row => row.d === d.getDate()) : null;
    const decOther = decRow ? {
      paksha: decRow.p === "K" ? "కృష్ణ పక్షం" : "శుక్ల పక్షం",
      tithi: (tithiTe[decRow.t] || decRow.t || "—") + (decRow.te ? " • " + decRow.te + " వరకు" : ""),
      nakshatra: (nakTe[String(decRow.n || "").replace(/ /g,"_")] || decRow.n || "—") + (decRow.ne ? " • " + decRow.ne + " వరకు" : ""),
      yoga: decRow.y || "—",
      karana: decRow.k || "—",
      sunrise: decRow.sr || "—",
      sunset: decRow.ss || "—",
      rahu: decRow.r || "—",
      yamaganda: decRow.ym || "—",
      gulika: decRow.g || "—",
      festival: decRow.f || "ప్రత్యేక పండుగ నమోదు లేదు"
    } : null;
    const jan = d.getFullYear()===2027 && d.getMonth()===0 && isHyd ? january2027[d.getDate()] : null;
    const r = is2027 && isHyd && referenceReady ? referenceRows.find(x => x.m === d.getMonth()+1 && x.d === d.getDate()) : null;
    const set = (id, value) => $(id).textContent = language === "en" ? translateValue(value || "—") : (value || "—");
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
      $("festivalValue").textContent = language === "en" ? "Panchak, Gandamoola, Ravi Yoga, Vidala Yoga." : "పంచకము, గండమూలం, రవి యోగం, విడాల యోగం.";
      $("dataMessage").textContent = "డిసెంబర్ 19, 2026 పంచాంగ వివరాలు Drik Panchang ఆధారంగా చేర్చబడ్డాయి. అన్ని సమయాలు IST. ఇతర తేదీల వివరాలు ధృవీకరణ తర్వాత చేర్చుతాం.";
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
      $("dataMessage").textContent = "డిసెంబర్ 20, 2026 పంచాంగ వివరాలు Drik Panchang మరియు KalPanchangతో పోల్చి చేర్చబడ్డాయి. వేర్వేరు మూలాల్లో కొన్ని సమయాలకు 1 నిమిషం తేడా ఉంది. అన్ని సమయాలు IST.";
      $("dataStatus").textContent = "పోల్చి పరిశీలించిన డేటా";
    } else if (decOther && isHyd) {
      ["paksha","tithi","nakshatra","yoga","karana","sunrise","sunset","rahu","yamaganda","gulika"].forEach(id => set(id, decOther[id]));
      $("festivalValue").textContent = language === "en" ? translateValue(decOther.festival) : decOther.festival;
      set("varjyam", decOther.varjyam);
      set("amrita", decOther.amrita);
      $("dataMessage").textContent = "డిసెంబర్ " + d.getDate() + ", 2026 పంచాంగం Drik Panchang రోజువారీ వివరాల ఆధారంగా చేర్చబడింది. అన్ని సమయాలు IST. ప్రచురణకు ముందు స్థానిక పంచాంగకర్తతో ముఖ్యమైన వ్రత తేదీలను ధృవీకరించండి.";
      $("dataStatus").textContent = "Drik Panchang ఆధారం";
    } else if (d.getFullYear()===2026 && d.getMonth()===11 && isHyd && december2026[d.getDate()]) {
      const dec = december2026[d.getDate()];
      ["paksha","tithi","nakshatra","yoga","karana","sunrise","sunset","rahu","yamaganda","gulika"].forEach(id => set(id, dec[id]));
      set("varjyam", dec.varjyam || "డేటా అందుబాటులో లేదు");
      set("amrita", dec.amrita || "డేటా అందుబాటులో లేదు");
      $("festivalValue").textContent = language === "en" ? translateValue(dec.festival || "ప్రత్యేక పండుగ / వ్రతం నమోదు లేదు") : (dec.festival || "ప్రత్యేక పండుగ / వ్రతం నమోదు లేదు");
      $("dataMessage").textContent = "డిసెంబర్ 2026 వివరాలు రోజువారీ పంచాంగ రిఫరెన్స్ ఆధారంగా చేర్చబడ్డాయి. అన్ని సమయాలు IST.";
      $("dataStatus").textContent = "డిసెంబర్ 2026 • రిఫరెన్స్ డేటా";
    } else if (d.getFullYear()===2027 && d.getMonth()===1 && isHyd && window.FEBRUARY2027_DETAILS) {
      const f = window.FEBRUARY2027_DETAILS[d.getDate()];
      const periods = getHyderabadDayPeriods(d);
      set("paksha", f.paksha);
      set("tithi", f.tithi);
      set("nakshatra", f.nakshatra);
      set("yoga", "ఈ నెల reference PDFలో లేదు");
      set("karana", "ఈ నెల reference PDFలో లేదు");
      set("sunrise", "ఉదయం 6:35 – 6:48 (నెలవారీ పరిధి)");
      set("sunset", "సాయంత్రం 6:11 – 6:22 (నెలవారీ పరిధి)");
      set("rahu", f.rahu);
      set("yamaganda", "అంచనా: " + periods.yamaganda);
      set("gulika", "అంచనా: " + periods.gulika);
      if ($("varjyam")) set("varjyam", f.varjyam);
      if ($("amrita")) set("amrita", f.amrita);
      $("festivalValue").textContent = f.festival || "ప్రత్యేక పండుగ / వ్రతం నమోదు లేదు";
      $("dataMessage").textContent = "ఫిబ్రవరి 2027 వివరాలు మీరు అందించిన తెలుగు సంపద నెలవారీ PDF నుంచి నమోదు చేశాం. రాహుకాలం, వర్జ్యం, అమృతకాలం మూల PDF ప్రకారం. యమగండం, గుళిక అంచనా గణనలు మాత్రమే. సూర్యోదయం/సూర్యాస్తమయం నెలవారీ పరిధి; రోజువారీ విలువలు కావు. యోగం, కరణం PDFలో లేవు.";
      $("dataStatus").textContent = "ఫిబ్రవరి PDF ఆధారం • కొన్ని వివరాలు అంచనా";
    } else if (d.getFullYear() === 2027 && d.getMonth() === 0 && isHyd) {
      const j = januaryPanchangDetails[d.getDate()];
      const base = january2027[d.getDate()];
      const periods = getHyderabadDayPeriods(d);
      if (j) {
        set("paksha", j.paksha);
        set("tithi", j.tithi);
        set("nakshatra", j.nakshatra);
        set("yoga", base ? base[0] : "ఈ reference PDFలో లేదు");
        set("karana", "ఈ reference PDFలో లేదు");
        set("sunrise", base ? base[1] : "సుమారు " + periods.sunrise);
        set("sunset", base ? base[2] : "సుమారు " + periods.sunset);
        set("rahu", j.rahu);
        set("yamaganda", "అంచనా: " + periods.yamaganda);
        set("gulika", "అంచనా: " + periods.gulika);
        set("varjyam", j.varjyam);
        set("amrita", j.amrita);
        $("festivalValue").textContent = j.festival || "ప్రత్యేక పండుగ / వ్రతం నమోదు లేదు";
        $("dataMessage").textContent = "జనవరి 2027 హైదరాబాద్ పంచాంగ వివరాలు తెలుగు సంపద నెలవారీ PDF ఆధారంగా చేర్చబడ్డాయి. తిథి, నక్షత్రం, రాహుకాలం, వర్జ్యం, అమృతకాలం మూల PDF ప్రకారం. యోగం, సూర్యోదయం, సూర్యాస్తమయం పేజీలోని జనవరి reference data నుంచి; యమగండం, గుళిక గణన ఆధారంగా అంచనా. కరణం మూల PDFలో లేదు. అన్ని సమయాలు IST.";
        $("dataStatus").textContent = "జనవరి 2027 • PDF ఆధారం";
      } else {
        ["paksha","tithi","nakshatra","yoga","karana","sunrise","sunset","rahu","yamaganda","gulika","varjyam","amrita"].forEach(id => set(id, "డేటా అందుబాటులో లేదు"));
        $("festivalValue").textContent = "ఈ తేదీకి పంచాంగ వివరాలు అందుబాటులో లేవు.";
        $("dataMessage").textContent = "జనవరి 2027 తేదీకి వివరాలు లోడ్ కాలేదు.";
        $("dataStatus").textContent = "డేటా అందుబాటులో లేదు";
      }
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
      $("festivalValue").textContent = language === "en" ? translateValue((jan && jan[4]) || (r && r.notes) || "ప్రత్యేక పండుగ / వ్రతం నమోదు లేదు") : ((jan && jan[4]) || (r && r.notes) || "ప్రత్యేక పండుగ / వ్రతం నమోదు లేదు");
      $("dataMessage").textContent = "యమగండం, గుళిక కాలం సూర్యోదయ–సూర్యాస్తమయ గణన ఆధారంగా అంచనా లెక్కలు. మిగతా పంచాంగ వివరాలు reference dataset ఆధారంగా; తుది పంచాంగంగా పరిగణించవద్దు.";
      $("dataStatus").textContent = "కాలాలు గణన ఆధారితం • పరిశీలన అవసరం";
    } else {
      ["paksha","tithi","nakshatra","yoga","karana","sunrise","sunset","rahu","yamaganda","gulika"].forEach(id => set(id, "డేటా అందుబాటులో లేదు"));
      $("festivalValue").textContent = language === "en" ? "Verified festival information is not available for this date." : "ఈ తేదీకి ధృవీకరించిన పండుగ సమాచారం అందుబాటులో లేదు.";
      $("dataStatus").textContent = is2027 && !isHyd ? "ప్రాంతీయ రిఫరెన్స్ మాత్రమే" : "డేటా పెండింగ్";
      $("dataMessage").textContent = !isHyd ? "ఈ రిఫరెన్స్ డేటా ఎంచుకున్న ప్రాంతానికి మాత్రమే." : (!is2027 ? "ఈ రిఫరెన్స్ ఫైల్‌లో 2027 సంవత్సరం మాత్రమే ఉంది. డిసెంబర్ 2026 వివరాలు ఇంకా సిద్ధం కాలేదు." : "ఈ తేదీకి reference వివరాలు లోడ్ కాలేదు.");
    }

    // Hide Panchangam fields that are unavailable, unverified, estimated, or only shown as a monthly range.
    document.querySelectorAll(".info-grid > div").forEach(card => {
      const value = card.querySelector("b")?.textContent?.trim() || "";
      const unavailable = /ధృవీకరణ పెండింగ్|రిఫరెన్స్ డేటా పెండింగ్|డేటా అందుబాటులో లేదు|ఈ నెల reference PDFలో లేదు|ఈ reference sheetలో లేదు|అంచనా:|నెలవారీ పరిధి|సుమారు|—|Verification pending|Reference data pending|Data unavailable|not in (?:the )?(?:reference )?PDF|estimated|monthly range/i.test(value);
      card.hidden = unavailable;
      card.style.display = unavailable ? "none" : "";
    });

    // The Vaikuntha Ekadashi / Gita Jayanti feature is date-specific; never leave it on unrelated dates.
    const ekadashiFeature = $("vaikunthaEkadashi");
    if (ekadashiFeature) {
      const showEkadashi = d.getFullYear() === 2026 && d.getMonth() === 11 && d.getDate() === 20;
      ekadashiFeature.hidden = !showEkadashi;
    }
    renderFestivalGreeting();
  }

  // Match a festival name from the selected Panchangam date to an existing site deity image.
  function renderFestivalGreeting() {
    const value = $("festivalValue")?.textContent || "";
    const text = value.trim();
    const lower = text.toLowerCase();
    // These are named observances: show their special poster only when the selected date's Panchangam names them.
    const specialItems = [
      { keys:["దత్త జయంతి","దత్తాత్రేయ జయంతి","దత్తాత్రేయ","dattatreya jayanti"], title:"దత్త జయంతి శుభాకాంక్షలు", image:"12-dattatreya.png", alt:"శ్రీ దత్తాత్రేయ స్వామి" },
      { keys:["హనుమాన్ జయంతి","హనుమజ్జయంతి","hanuman jayanti"], title:"హనుమాన్ జయంతి శుభాకాంక్షలు", image:"11-hanuman.png", alt:"శ్రీ హనుమంతుడు" },
      { keys:["వైకుంఠ ఏకాదశి","మోక్షద ఏకాదశి","వైకుంఠద్వార","vaikuntha ekadashi","mokshada ekadashi"], title:"వైకుంఠ ఏకాదశి శుభాకాంక్షలు", image:"04-krishna.png", alt:"శ్రీమహావిష్ణువు" },
      { keys:["గీతా జయంతి","gita jayanti"], title:"గీతా జయంతి శుభాకాంక్షలు", image:"04-krishna.png", alt:"శ్రీకృష్ణ పరమాత్మ" },
      { keys:["జన్మాష్టమి","కృష్ణాష్టమి","janmashtami","krishna ashtami"], title:"శ్రీకృష్ణ జన్మాష్టమి శుభాకాంక్షలు", image:"04-krishna.png", alt:"శ్రీకృష్ణుడు" },
      { keys:["మహాశివరాత్రి","maha shivaratri"], title:"మహాశివరాత్రి శుభాకాంక్షలు", image:"08-shiva.png", alt:"పరమశివుడు" },
      { keys:["రామ నవమి","శ్రీరామ నవమి","rama navami"], title:"శ్రీరామ నవమి శుభాకాంక్షలు", image:"06-rama.png", alt:"శ్రీరాముడు" },
      { keys:["దీపావళి","దీపావళి అమావాస్య","వరలక్ష్మీ వ్రతం","లక్ష్మీ పూజ","diwali","varalakshmi"], title:"శుభ దీపావళి • శ్రీ మహాలక్ష్మీ కటాక్షం కలగాలి", image:"09-lakshmi.png", alt:"శ్రీ మహాలక్ష్మీ దేవి" },
      { keys:["వసంత పంచమి","శ్రీపంచమి","సరస్వతి పూజ","vasanta panchami"], title:"వసంత పంచమి శుభాకాంక్షలు", image:"03-saraswati.png", alt:"సరస్వతీ దేవి" },
      { keys:["వినాయక చవితి","గణేశ చతుర్థి","గణేష్ చతుర్థి","ganesh chaturthi"], title:"వినాయక చవితి శుభాకాంక్షలు", image:"10-ganesha.png", alt:"శ్రీ గణపతి" }
    ];
    const match = specialItems.find(item => item.keys.some(key => lower.includes(key.toLowerCase())));
    const image = $("festivalGreetingImage");
    if (!image) return;
    if (match) {
      $("festivalGreetingLabel").textContent = "పండుగ ప్రత్యేక శుభాకాంక్షలు";
      image.src = match.image;
      image.alt = match.alt;
      $("festivalGreetingTitle").textContent = match.title;
      $("festivalGreetingText").textContent = text + " • మీకు, మీ కుటుంబ సభ్యులకు శుభం కలగాలి.";
    } else {
      // On all other dates, use the site's existing weekday-based devotional image and blessing.
      const daily = getDailyGodImage(selectedDate);
      $("festivalGreetingLabel").textContent = "రోజువారీ భక్తి సందేశం";
      image.src = daily.src;
      image.alt = daily.name + " — రోజువారీ భక్తి చిత్రం";
      $("festivalGreetingTitle").textContent = daily.name + " ఆశీస్సులు మీకు కలగాలి";
      $("festivalGreetingText").textContent = daily.blessing + " • మీకు, మీ కుటుంబ సభ్యులకు శుభం కలగాలి.";
    }
  }

  // Lightweight flower shower, triggered only when the visitor taps the button.
  const flowerButton = $("flowerShowerBtn");
  if (flowerButton) flowerButton.addEventListener("click", () => {
    const art = $("festivalGreetingArt");
    const status = $("flowerShowerStatus");
    if (!art) return;
    const flowers = ["🌸","🌺","🌼","💮","🌷"];
    for (let i = 0; i < 22; i++) {
      const petal = document.createElement("span");
      petal.className = "festival-petal";
      petal.textContent = flowers[i % flowers.length];
      petal.style.left = (4 + Math.random() * 92) + "%";
      petal.style.animationDelay = (Math.random() * 650) + "ms";
      petal.style.setProperty("--petal-drift", ((Math.random() - .5) * 100) + "px");
      art.appendChild(petal);
      petal.addEventListener("animationend", () => petal.remove(), {once:true});
    }
    if (status) status.textContent = "🌸 శుభాకాంక్షలతో పూల వర్షం!";
  });
  const shareFestivalButton = $("shareFestivalGreeting");
  if (shareFestivalButton) shareFestivalButton.addEventListener("click", async () => {
    const title = $("festivalGreetingTitle")?.textContent || "శుభాకాంక్షలు";
    const description = $("festivalGreetingText")?.textContent || "మీకు, మీ కుటుంబ సభ్యులకు శుభం కలగాలి.";
    const pageUrl = location.href.split("#")[0] + "#festivalGreeting";
    const message = title + "\n" + description + "\nSANATANA HUB\n" + pageUrl;
    const image = $("festivalGreetingImage");
    try {
      if (image && image.complete && image.naturalWidth > 0 && navigator.share && navigator.canShare) {
        const response = await fetch(image.currentSrc || image.src, { mode: "cors" });
        if (!response.ok) throw new Error("Image could not be loaded");
        const blob = await response.blob();
        const file = new File([blob], "sanatana-hub-greetings.png", { type: blob.type || "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ title, text: message, files: [file] });
          return;
        }
      }
    } catch (error) {
      if (error && error.name === "AbortError") return;
      // Fall back to a text-and-link share when image sharing is unavailable.
    }
    window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank", "noopener");
  });

  function renderCalendar() {
    const yearTransition = document.getElementById("calendarYearTransition");
    const monthTitle = document.getElementById("monthTitle");
    const calendarGrid = document.getElementById("daysGrid");
    const prevButton = document.getElementById("prevMonth");
    const nextButton = document.getElementById("nextMonth");
    if (!monthTitle || !calendarGrid || !prevButton || !nextButton) return;
    if (yearTransition) {
      yearTransition.textContent = language === "en"
        ? (shownMonth.getFullYear() === 2026 ? "2026 YEAR END  →  2027 CALENDAR" : "2027 CALENDAR")
        : (shownMonth.getFullYear() === 2026 ? "2026 ముగింపు  →  2027 క్యాలెండర్" : "2027 క్యాలెండర్");
    }
    monthTitle.textContent = (language === "en" ? monthsEn[shownMonth.getMonth()] : monthsTe[shownMonth.getMonth()]) + " " + shownMonth.getFullYear();
    prevButton.disabled = shownMonth <= minMonth;
    nextButton.disabled = shownMonth >= maxMonth;
    prevButton.style.opacity = prevButton.disabled ? ".35" : "1";
    nextButton.style.opacity = nextButton.disabled ? ".35" : "1";
    const firstDay = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), 1).getDay();
    const daysInMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push("<span class=\"blank\" aria-hidden=\"true\"></span>");
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), day);
      const dateKey = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
      const selected = sameDay(date, selectedDate);
      const disabled = !inRange(date);
      const classes = (date.getDay() === 0 ? "sunday " : "") + (selected ? "selected" : "");
      cells.push("<button type=\"button\" data-calendar-date=\"" + dateKey + "\" aria-pressed=\"" + (selected ? "true" : "false") + "\" aria-label=\"" + (language === "en" ? monthsEn[date.getMonth()] : monthsTe[date.getMonth()]) + " " + day + ", " + date.getFullYear() + "\"" + (classes ? " class=\"" + classes.trim() + "\"" : "") + (disabled ? " disabled style=\"opacity:.28;cursor:not-allowed\"" : "") + ">" + day + "</button>");
    }
    calendarGrid.innerHTML = cells.join("");
    calendarGrid.style.display = "grid";
    calendarGrid.style.gridTemplateColumns = "repeat(7, minmax(0, 1fr))";
    calendarGrid.style.gap = "4px";
    calendarGrid.style.minHeight = "auto";
  }
  window.addEventListener("sanatana:calendar-date-change", event => {
    const raw = event.detail && event.detail.date;
    if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return;
    const parts = raw.split("-").map(Number);
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    if (!inRange(date)) return;
    selectedDate = date;
    shownMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    syncDateUrl();
    updateDetails();
    renderCalendar();
  });

  const calendarGridClick = document.getElementById("daysGrid");
  if (calendarGridClick && !calendarGridClick.dataset.dateHandler) {
    calendarGridClick.dataset.dateHandler = "ready";
    calendarGridClick.addEventListener("click", event => {
      const button = event.target.closest("button[data-calendar-date]");
      if (!button || button.disabled) return;
      const parts = button.dataset.calendarDate.split("-").map(Number);
      const date = new Date(parts[0], parts[1] - 1, parts[2]);
      if (!inRange(date)) return;
      selectedDate = date;
      shownMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      syncDateUrl();
      updateDetails();
      renderCalendar();
    });
  }
  $("prevMonth").addEventListener("click", () => {
    const d = new Date(shownMonth.getFullYear(),shownMonth.getMonth()-1,1);
    if (d >= minMonth) { shownMonth=d; renderCalendar(); }
  });
  $("nextMonth").addEventListener("click", () => {
    const d = new Date(shownMonth.getFullYear(),shownMonth.getMonth()+1,1);
    if (d <= maxMonth) { shownMonth=d; renderCalendar(); }
  });
  $("todayBtn").addEventListener("click", () => {
    const today = clampSupportedDate(getIndiaToday());
    selectedDate = today;
    shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    syncDateUrl();
    updateDetails();
    renderCalendar();
    $("day").scrollIntoView({behavior:"smooth",block:"start"});
  });
  const uiText = {
    en: {
      nav:["⌂ Home","▦ Panchangam","✦ Festivals","🏛️ Government Holidays","🙏 Slokas","🎬 Videos","🙏 Devotional Images","🌸 Good Morning"],
      miniTitle:"▦ SANATANA CALENDAR", selected:"Selected day", selectedBtn:"View selected date details →",
      welcomePill:"A collection of auspicious days",welcomeTitle:"Our tradition…",welcomeTitle2:"with us every day.",
      welcomeDesc:"Explore Telugu Panchangam, festivals, Vratas and Sanatana Dharma in one place.",
      quick:["Panchangam","Festivals","Government Holidays","Slokas","Videos","Vratas","Quizzes"],
      region:"Regional Telugu Panchangam",city:"Select city",dayHeading:"Daily Panchangam Details",
      labels:["Weekday","Paksha","Tithi","Nakshatra","Yoga","Karana","Sunrise","Sunset","Rahu Kalam","Yamagandam","Gulika Kalam"],
      noteTitle:"Panchangam Note",festival:"Festivals / Vratas",
      booksPill:"SANATANA HUB eBooks",booksTitle:"Treasures of Sanatana Wisdom",
      booksDesc:"Bhagavad Gita, life lessons, children's stories and more.",
      booksLink:"Explore eBooks ↗",footer:"© 2026–2027 SANATANA HUB • Telugu Panchangam",
      install:"Install App"
    },
    te: {
      nav:["⌂ హోమ్","▦ పంచాంగం","✦ పండుగలు","🏛️ ప్రభుత్వ సెలవులు","🙏 శ్లోకాలు","🎬 వీడియోలు","🙏 భక్తి చిత్రాలు","🌸 శుభోదయం"],
      miniTitle:"▦ సనాతన క్యాలెండర్", selected:"ఎంపిక చేసిన రోజు", selectedBtn:"ఎంపిక చేసిన రోజు వివరాలు చూడండి →",
      welcomePill:"శుభ దినాల సమాహారం",welcomeTitle:"మన సంప్రదాయం…",welcomeTitle2:"ప్రతి రోజు మనతోనే.",
      welcomeDesc:"తెలుగు పంచాంగం, పండుగలు, వ్రతాలు మరియు సనాతన ధర్మ విశేషాలను ఒకేచోట తెలుసుకోండి.",
      quick:["పంచాంగం","పండుగలు","ప్రభుత్వ సెలవులు","శ్లోకాలు","వీడియోలు","వ్రతాలు","క్విజ్‌లు"],
      region:"ప్రాంతీయ తెలుగు పంచాంగం",city:"నగరం ఎంచుకోండి",dayHeading:"ఈ రోజు పంచాంగ వివరాలు",
      labels:["వారం","పక్షం","తిథి","నక్షత్రం","యోగం","కరణం","సూర్యోదయం","సూర్యాస్తమయం","రాహుకాలం","యమగండం","గుళిక"],
      noteTitle:"పంచాంగ సూచన",festival:"పండుగలు / వ్రతాలు",
      booksPill:"SANATANA HUB eBooks",booksTitle:"సనాతన జ్ఞాన సంపద",
      booksDesc:"భగవద్గీత, జీవిత పాఠాలు, పిల్లల కథలు మరియు మరిన్ని పుస్తకాలు.",
      booksLink:"పుస్తకాలు చూడండి ↗",footer:"© 2026–2027 SANATANA HUB • తెలుగు పంచాంగం",
      install:"యాప్ ఇన్‌స్టాల్"
    }
  };
  const translations = {
    "శుక్ల పక్షం":"Shukla Paksha","కృష్ణ పక్షం":"Krishna Paksha","నవమి":"Navami","దశమి":"Dashami","ఏకాదశి":"Ekadashi","ద్వాదశి":"Dwadashi","త్రయోదశి":"Trayodashi","చతుర్దశి":"Chaturdashi","పౌర్ణమి":"Purnima","అమావాస్య":"Amavasya","పాడ్యమి":"Pratipada","విదియ":"Dwitiya","తదియ":"Tritiya","చవితి":"Chaturthi","పంచమి":"Panchami","షష్ఠి":"Shashti","సప్తమి":"Saptami","అష్టమి":"Ashtami",
    "అశ్విని":"Ashwini","భరణి":"Bharani","కృత్తిక":"Krittika","రోహిణి":"Rohini","మృగశిర":"Mrigashira","ఆర్ద్ర":"Ardra","పునర్వసు":"Punarvasu","పుష్యమి":"Pushya","ఆశ్లేష":"Ashlesha","మఖ":"Magha","పుబ్బ":"Purva Phalguni","ఉత్తర":"Uttara Phalguni","హస్త":"Hasta","చిత్త":"Chitra","స్వాతి":"Swati","విశాఖ":"Vishakha","అనూరాధ":"Anuradha","జ్యేష్ఠ":"Jyeshtha","మూల":"Mula","పూర్వాషాఢ":"Purva Ashadha","ఉత్తరాషాఢ":"Uttara Ashadha","శ్రవణం":"Shravana","ధనిష్ఠ":"Dhanishta","శతభిషం":"Shatabhisha","పూర్వాభాద్ర":"Purva Bhadrapada","ఉత్తరాభాద్ర":"Uttara Bhadrapada","రేవతి":"Revati",
    "ఉదయం":"AM","సాయంత్రం":"PM","మధ్యాహ్నం":"PM","రాత్రి":"Night","తెల్లవారుజామున":"early morning","వరకు":"until","తర్వాత":"then","ధృవీకరణ పెండింగ్":"Verification pending","డేటా అందుబాటులో లేదు":"Data unavailable","రిఫరెన్స్ డేటా పెండింగ్":"Reference data pending","ఈ reference sheetలో లేదు":"Not available in this reference sheet","ప్రత్యేక పండుగ / వ్రతం నమోదు లేదు":"No special festival / vrata listed","ఈ తేదీకి ధృవీకరించిన పండుగ సమాచారం అందుబాటులో లేదు.":"Verified festival information is not available for this date."
  };
  function translateValue(value) {
    let out = value || "";
    Object.keys(translations).sort((a,b)=>b.length-a.length).forEach(k=>{ out=out.split(k).join(translations[k]); });
    return out.replace(/మోక్షద/g,"Mokshada").replace(/వైకుంఠ/g,"Vaikuntha").replace(/గీతా జయంతి/g,"Gita Jayanti").replace(/మకర సంక్రాంతి/g,"Makara Sankranti").replace(/ఉత్తరాయణం/g,"Uttarayana").replace(/భోగి/g,"Bhogi").replace(/కనుమ/g,"Kanuma").replace(/ముక్కనుమ/g,"Mukkanuma").replace(/ప్రదోష వ్రతం/g,"Pradosha Vrata").replace(/సంకష్టి చతుర్థి/g,"Sankashti Chaturthi").replace(/పుష్య పౌర్ణమి/g,"Pushya Purnima");
  }
  function applyLanguage() {
    const t=uiText[language];
    document.documentElement.lang=language;
    document.querySelectorAll(".nav a").forEach((el,i)=>el.textContent=t.nav[i]||el.textContent);
    $("installBtn").textContent=t.install;
    document.querySelector(".mini-title").textContent=t.miniTitle;
    $("selectedFullDate").textContent=(language==="en"?monthsEn[selectedDate.getMonth()]:monthsTe[selectedDate.getMonth()])+" "+selectedDate.getDate()+", "+selectedDate.getFullYear();
    document.querySelector(".mini-legend span").innerHTML='<i class="gold-dot"></i> '+t.selected;
    $("todayBtn").textContent=t.selectedBtn;
    const welcome=document.querySelector(".welcome");
    welcome.querySelector(".pill").textContent=t.welcomePill;
    welcome.querySelector("h1").innerHTML=t.welcomeTitle+"<br><em>"+t.welcomeTitle2+"</em>";
    welcome.querySelector("p").textContent=t.welcomeDesc;
    document.querySelectorAll(".quick-links b").forEach((el,i)=>el.textContent=t.quick[i]);
    document.querySelector(".location-row .pill").textContent=t.region;
    document.querySelector('label[for="citySelect"]').textContent=t.city;
    document.querySelector(".panchang-info h3").textContent=t.dayHeading;
    document.querySelectorAll(".info-grid small").forEach((el,i)=>el.textContent=t.labels[i]);
    document.querySelector(".day-note h3").textContent=t.noteTitle;
    document.querySelector(".festival-reference small").textContent=t.festival;
    const bookSection = document.querySelector(".books-section");
    const bookTexts = language === "en" ? [
      "SANATANA HUB • BOOKS & JOURNALS","A treasury of Sanatana wisdom",
      "Explore SANATANA HUB publications — from spiritual wisdom to children's stories and creative activity books.",
      "2027 Premium Daily Diary","Plan your days, record gratitude, thoughts and goals.",
      "Krishna Wisdom Journal","Reflect on the wisdom of Shri Krishna and bring timeless thoughts into everyday life.",
      "Our Book Categories","Spiritual & Devotional","Bhagavad Gita, sacred verses, mantra japa and devotional reading.",
      "Kids Stories","Moral stories, bedtime reads and stories from Indian epics for children.",
      "Kids Activity Books","Little Krishna Activity Book, screen-free activities and fun learning.",
      "Puzzles & Games","Mazes, word searches, Sudoku and brain-teasing puzzles.",
      "Diaries & Journals","Daily diaries, Krishna Wisdom Journal, gratitude and spiritual journals.",
      "Self-Growth & Motivation","Life lessons, positive habits, confidence and personal growth.",
      "SANATANA HUB eBooks","Explore our complete SANATANA HUB eBooks collection.","SANATANA HUB eBooks ↗","View on Amazon ↗","View on Amazon ↗"
    ] : [
      "SANATANA HUB • పుస్తకాలు & జర్నల్స్","సనాతన జ్ఞాన సంపద",
      "ఆధ్యాత్మిక జ్ఞానం నుంచి పిల్లల కథలు, సృజనాత్మక పుస్తకాల వరకు — SANATANA HUB ప్రచురణలను అన్వేషించండి.",
      "2027 Premium Daily Diary","రోజువారీ ప్రణాళిక, కృతజ్ఞత, ఆలోచనలు మరియు మీ లక్ష్యాల కోసం.",
      "Krishna Wisdom Journal","శ్రీకృష్ణుని జ్ఞానాన్ని చదవడానికి, ఆలోచించడానికి, మీ జీవితంలో అన్వయించుకోవడానికి.",
      "మా పుస్తకాల విభాగాలు","Spiritual & Devotional","భగవద్గీత, శ్లోకాలు, మంత్ర జపం మరియు భక్తి సంబంధిత పుస్తకాలు.",
      "Kids Stories","పిల్లల కోసం నీతి కథలు, bedtime stories మరియు ఇతిహాస కథలు.",
      "Kids Activity Books","Little Krishna Activity Book, screen-free activities మరియు సరదా అభ్యాసం.",
      "Puzzles & Games","Maze, word search, Sudoku మరియు మెదడుకు పదును పెట్టే పజిల్స్.",
      "Diaries & Journals","Daily diaries, Krishna Wisdom Journal, gratitude మరియు spiritual journals.",
      "Self-Growth & Motivation","జీవిత పాఠాలు, మంచి అలవాట్లు, ఆత్మవిశ్వాసం మరియు వ్యక్తిత్వ వికాసం.",
      "SANATANA HUB eBooks","మా పూర్తి eBooks collection ను ఇక్కడ చూడండి.","SANATANA HUB eBooks ↗","Amazonలో చూడండి ↗","Amazonలో చూడండి ↗"
    ];
    if (bookSection) {
      const nodes = [".books-intro .pill",".books-intro h2",".books-intro p",
        ".diary-book h3",".diary-book p",".krishna-book h3",".krishna-book p",
        ".category-title",
        ".book-category:nth-child(1) h3",".book-category:nth-child(1) p",
        ".book-category:nth-child(2) h3",".book-category:nth-child(2) p",
        ".book-category:nth-child(3) h3",".book-category:nth-child(3) p",
        ".book-category:nth-child(4) h3",".book-category:nth-child(4) p",
        ".book-category:nth-child(5) h3",".book-category:nth-child(5) p",
        ".book-category:nth-child(6) h3",".book-category:nth-child(6) p",
        ".books-cta b",".books-cta p",".books-cta a",".diary-book .amazon-book-link",".krishna-book .amazon-book-link"];
      nodes.forEach((selector,i)=>{const el=bookSection.querySelector(selector);if(el)el.textContent=bookTexts[i];});
      if (language === "te") {
        bookSection.querySelector(".diary-book small").textContent = "2027 ప్రత్యేకం";
        bookSection.querySelector(".krishna-book small").textContent = "జ్ఞానం • ఆత్మపరిశీలన";
        bookSection.querySelector(".amazon-featured-cta a").textContent = "అమెజాన్‌లో మా పుస్తకాలు చూడండి ↗";
      } else {
        bookSection.querySelector(".diary-book small").textContent = "2027 SPECIAL";
        bookSection.querySelector(".krishna-book small").textContent = "WISDOM & REFLECTION";
        bookSection.querySelector(".amazon-featured-cta a").textContent = "Our Own Books on Amazon ↗";
      }
    }
    const devotionalText = language === "te" ? {
      mainPill:"నిత్య భక్తి శుభాకాంక్షలు",
      wishesPill:"రోజువారీ శుభోదయ శుభాకాంక్షలు",
      wisdomPill:"నిత్య జ్ఞానామృతం",
      download:"⬇ చిత్రాన్ని దించుకోండి",
      share:"↗ వాట్సాప్‌లో పంచుకోండి",
      wisdomDesc:"భగవద్గీత, ఉపనిషత్తులు మరియు భక్తి సూక్తుల స్ఫూర్తితో ధర్మం, జ్ఞానం, ప్రశాంతత గురించి ఆలోచనలు."
    } : {
      mainPill:"DAILY DEVOTIONAL GREETINGS",
      wishesPill:"DAILY GOOD MORNING WISHES",
      wisdomPill:"DAILY WISDOM",
      download:"⬇ Download Image",
      share:"↗ WhatsApp Share",
      wisdomDesc:"Reflections on dharma, wisdom and peace inspired by the Bhagavad Gita, Upanishads and devotional teachings."
    };
    const devotionalIntro = document.querySelector(".daily-devotion > .daily-devotion-intro .pill");
    const wishesIntro = document.querySelector(".good-morning-wishes .daily-devotion-intro .pill");
    const wisdomIntro = document.querySelector(".quote-section .daily-devotion-intro .pill");
    if (devotionalIntro) devotionalIntro.textContent = devotionalText.mainPill;
    if (wishesIntro) wishesIntro.textContent = devotionalText.wishesPill;
    if (wisdomIntro) wisdomIntro.textContent = devotionalText.wisdomPill;
    const wisdomDesc = document.querySelector(".quote-section .daily-devotion-intro p");
    if (wisdomDesc) wisdomDesc.textContent = devotionalText.wisdomDesc;
    if ($("downloadGodImage")) $("downloadGodImage").textContent = devotionalText.download;
    if ($("shareGodImage")) $("shareGodImage").textContent = devotionalText.share;
    if ($("downloadGoodMorning")) $("downloadGoodMorning").textContent = devotionalText.download;
    if ($("shareGoodMorning")) $("shareGoodMorning").textContent = devotionalText.share;
    document.querySelector("footer").textContent=t.footer;
    updateDetails(); renderCalendar();
  }
  const shareDateButton = $("shareDateLink");
  if (shareDateButton) {
    shareDateButton.addEventListener("click", async () => {
      const url = dateUrl(selectedDate) + "&shared=1";
      const title = "SANATANA HUB • " + (language === "en" ? monthsEn[selectedDate.getMonth()] : monthsTe[selectedDate.getMonth()]) + " " + selectedDate.getDate() + ", " + selectedDate.getFullYear();
      const text = title + " — " + (language === "en" ? "Daily Panchangam" : "రోజువారీ పంచాంగం");
      try {
        if (navigator.share) await navigator.share({title, text, url});
        else if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(url);
          shareDateButton.textContent = language === "en" ? "Link copied ✓" : "లింక్ కాపీ అయింది ✓";
          window.setTimeout(() => { shareDateButton.textContent = language === "en" ? "Share this date ↗" : "ఈ తేదీని షేర్ చేయండి ↗"; }, 2200);
        } else {
          window.prompt(language === "en" ? "Copy this date link:" : "ఈ తేదీ లింక్ కాపీ చేయండి:", url);
        }
      } catch (error) {
        if (error && error.name !== "AbortError") window.prompt(language === "en" ? "Copy this date link:" : "ఈ తేదీ లింక్ కాపీ చేయండి:", url);
      }
    });
  }
  languageSelect.addEventListener("change",()=>{language=languageSelect.value;applyLanguage();});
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
      if (typeof window.gtag === "function") {
        window.gtag("event", "pwa_install_button_click", { event_category: "PWA" });
      }
      deferredInstallPrompt.prompt();
      const installChoice = await deferredInstallPrompt.userChoice;
      if (typeof window.gtag === "function") {
        window.gtag("event", "pwa_install_prompt_result", {
          event_category: "PWA",
          result: installChoice && installChoice.outcome ? installChoice.outcome : "unknown"
        });
      }
      deferredInstallPrompt = null;
      installButton.hidden = true;
    });
    window.addEventListener("appinstalled", () => {
      if (typeof window.gtag === "function") {
        window.gtag("event", "pwa_install", { event_category: "PWA" });
      }
      deferredInstallPrompt = null;
      installButton.hidden = true;
    });
  }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }


  // Daily devotional greetings: rotates the existing original site deity artwork.
  function getDailyGodImage(date) {
    if (date.getFullYear() === 2026 && date.getMonth() === 11 && date.getDate() === 20) {
      return {src:"vaikuntha-ekadashi-2026.webp",name:"వైకుంఠ ఏకాదశి & గీతా జయంతి",blessing:"శ్రీమహావిష్ణువు అనుగ్రహం, భగవద్గీత జ్ఞానం మీకు కలగాలి"};
    }
    const weekday = date.getDay();
    const alternate = Math.floor((date.getDate() - 1) / 7) % 2;
    const schedule = {
      0: {src:"file_00000000dba88211981806fc5b19fa90.png",name:"శ్రీ సూర్య భగవానుడు",blessing:"ఆరోగ్యం, తేజస్సు, శుభం కలగాలి"},
      1: {src:"08-shiva.png",name:"పరమశివుడు",blessing:"శాంతి, ఆరోగ్యం, శుభం కలగాలి"},
      2: {src:"11-hanuman.png",name:"శ్రీ హనుమంతుడు",blessing:"ధైర్యం, బలం, భక్తి మీకు కలగాలి"},
      3: {src:"03-saraswati.png",name:"శ్రీ సరస్వతీ దేవి",blessing:"జ్ఞానం, వివేకం, విద్యాభివృద్ధి మీకు కలగాలి"},
      4: {src:"12-dattatreya.png",name:"శ్రీ దత్తాత్రేయ స్వామి",blessing:"గురువుల అనుగ్రహం మీకు కలగాలి"},
      5: {src:"09-lakshmi.png",name:"శ్రీ మహాలక్ష్మి",blessing:"సిరిసంపదలు, సంతోషం మీ ఇంట నిండాలి"},
      6: {src:"07-venkateswara.png",name:"శ్రీ వేంకటేశ్వర స్వామి",blessing:"శ్రీనివాసుని కృప మీకు కలగాలి"}
    };
    return schedule[weekday];
  }
  const dailyDateLabel = date => new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"}).format(date);
  let selectedGreetingDate = new Date();
  selectedGreetingDate = new Date(selectedGreetingDate.getFullYear(),selectedGreetingDate.getMonth(),selectedGreetingDate.getDate());
  function renderDailyGreeting(date) {
    selectedGreetingDate = new Date(date.getFullYear(),date.getMonth(),date.getDate());
    const dayNumber = Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
    const item = getDailyGodImage(date);
    $("dailyGodImage").src = item.src;
    $("dailyGodImage").alt = item.name + " — Good Morning";
    $("dailyGodDate").textContent = dailyDateLabel(date);
    $("dailyGodGreeting").textContent = "శుభోదయం • Good Morning";
    $("dailyGodBlessing").textContent = item.blessing;
    document.querySelectorAll(".daily-gallery-item").forEach(button => {
      button.setAttribute("aria-pressed",button.dataset.day===String(dayNumber)?"true":"false");
    });
  }
  function buildDailyGallery() {
    const gallery = $("dailyImageGallery");
    const toggleGallery = $("toggleDailyGallery");
    if (toggleGallery) toggleGallery.addEventListener("click", () => {
      const opening = gallery.hidden;
      gallery.hidden = !opening;
      toggleGallery.setAttribute("aria-expanded", String(opening));
      toggleGallery.textContent = opening ? "చిత్రాలు దాచండి −" : "మరిన్ని చిత్రాలు చూడండి +";
    });
    const today = new Date();
    today.setHours(0,0,0,0);
    for(let offset=0;offset<30;offset++){
      const date=new Date(today);date.setDate(today.getDate()-offset);
      const dayNumber=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
      const item=getDailyGodImage(date);
      const button=document.createElement("button");
      button.type="button";button.className="daily-gallery-item";button.dataset.day=String(dayNumber);
      button.setAttribute("aria-pressed",offset===0?"true":"false");
      const img=document.createElement("img");img.src=item.src;img.alt=item.name;img.loading="lazy";
      const label=document.createElement("span");label.textContent=dailyDateLabel(date);
      button.append(img,label);
      button.addEventListener("click",()=>renderDailyGreeting(date));
      gallery.appendChild(button);
    }
    renderDailyGreeting(today);
  }
  $("downloadGodImage").addEventListener("click",()=>{
    const image=$("dailyGodImage");
    if(!image.complete || !image.naturalWidth){alert("Image is still loading. Please try again.");return;}
    const canvas=document.createElement("canvas");canvas.width=900;canvas.height=1125;
    const ctx=canvas.getContext("2d");
    const scale=Math.max(canvas.width/image.naturalWidth,canvas.height/image.naturalHeight);
    const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
    ctx.drawImage(image,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
    const gradient=ctx.createLinearGradient(0,650,0,1125);
    gradient.addColorStop(0,"rgba(35,17,12,0)");gradient.addColorStop(.38,"rgba(35,17,12,.82)");gradient.addColorStop(1,"rgba(35,17,12,.94)");
    ctx.fillStyle=gradient;ctx.fillRect(0,600,900,525);
    ctx.textAlign="center";ctx.fillStyle="#ffe5ad";ctx.font="30px sans-serif";
    ctx.fillText($("dailyGodDate").textContent,450,800);
    ctx.fillStyle="#ffe0a0";ctx.font="bold 58px sans-serif";
    ctx.fillText("శుభోదయం • Good Morning",450,895);
    ctx.fillStyle="#fff7e8";ctx.font="32px sans-serif";
    ctx.fillText($("dailyGodBlessing").textContent,450,1010);
    ctx.textAlign="right";ctx.fillStyle="#f8d58a";ctx.font="bold 25px sans-serif";
    ctx.fillText("SANATANA HUB",860,1090);
    canvas.toBlob(blob=>{
      if(!blob){alert("Could not create the image. Please try again.");return;}
      const url=URL.createObjectURL(blob);const a=document.createElement("a");
      a.href=url;a.download="sanatana-hub-good-morning.png";a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1500);
    },"image/png");
  });
  $("shareGodImage").addEventListener("click",async()=>{
    const image=$("dailyGodImage");
    const greetingDate=selectedGreetingDate || getIndiaToday();
    const dateText=[greetingDate.getFullYear(),String(greetingDate.getMonth()+1).padStart(2,"0"),String(greetingDate.getDate()).padStart(2,"0")].join("-");
    const calendarUrl=location.origin+location.pathname+"?date="+dateText+"#dailyImages";
    const message="శుభోదయం • Good Morning 🙏\n"+$("dailyGodBlessing").textContent+"\nSANATANA HUB\nక్యాలెండర్ చూడండి: "+calendarUrl;
    if(!image || !image.complete || !image.naturalWidth){
      alert("చిత్రం ఇంకా లోడ్ అవుతోంది. కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.");
      return;
    }
    try{
      const response=await fetch(image.currentSrc || image.src,{mode:"cors"});
      if(!response.ok) throw new Error("Image fetch failed");
      const blob=await response.blob();
      const mime=blob.type || "image/png";
      const extension=mime.includes("jpeg") ? "jpg" : "png";
      const file=new File([blob],"sanatana-hub-daily-devotional."+extension,{type:mime});
      if(navigator.share && navigator.canShare && navigator.canShare({files:[file]})){
        await navigator.share({files:[file],title:"SANATANA HUB Daily Devotional",text:message});
        return;
      }
      const downloadUrl=URL.createObjectURL(blob);
      const link=document.createElement("a");
      link.href=downloadUrl;
      link.download="sanatana-hub-daily-devotional."+extension;
      document.body.appendChild(link);link.click();link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(downloadUrl),2000);
      window.open("https://wa.me/?text="+encodeURIComponent(message),"_blank","noopener");
      alert("చిత్రం డౌన్‌లోడ్ అయింది. WhatsAppలో Attach → Gallery ద్వారా ఆ చిత్రాన్ని జతచేసి పంపండి. Captionలో క్యాలెండర్ లింక్ కూడా ఉంటుంది.");
    }catch(error){
      if(error && error.name==="AbortError") return;
      alert("చిత్రాన్ని పంచుకోలేకపోయాం. ముందుగా Download Image నొక్కి WhatsAppలో Gallery నుంచి పంపండి.");
    }
  });
  // Daily Wisdom: five uploaded Buddha quote posters.
  const wisdomPosters=["file_00000000955c8211b6ef412d3ff0f300.png","file_0000000069708211a6ab26b99e0e9f3f.png","file_00000000b2a08211b8628bde8aeb6375.png","file_00000000cb6c82119f47ccb3835fd287.png","file_00000000e97c8211a109362dbb4b5810.png"];
  let quoteIndex=0;
  const quoteImage=$("quotePosterImage");
  let wisdomRenderToken=0;
  function renderWisdomQuote(){
    const requestedIndex=quoteIndex;
    const requestedSrc=wisdomPosters[requestedIndex];
    const token=++wisdomRenderToken;
    // Preload before swapping to avoid a blank/flash between Buddha wisdom posters.
    const preload=new Image();
    preload.onload=()=>{
      if(token!==wisdomRenderToken)return;
      quoteImage.src=requestedSrc;
      quoteImage.alt="SANATANA HUB Daily Wisdom Buddha quote "+(requestedIndex+1);
      $("quoteNumber").textContent=String(requestedIndex+1).padStart(2,"0")+" / 05";
      $("quoteCounter").textContent=(requestedIndex+1)+" / 5";
    };
    preload.onerror=()=>{
      if(token!==wisdomRenderToken)return;
      console.error("SANATANA HUB wisdom poster could not be loaded:",requestedSrc);
    };
    preload.src=requestedSrc;
  }
  $("previousQuote").addEventListener("click",()=>{quoteIndex=(quoteIndex+4)%5;renderWisdomQuote();});
  $("nextQuote").addEventListener("click",()=>{quoteIndex=(quoteIndex+1)%5;renderWisdomQuote();});
  $("downloadQuote").addEventListener("click",()=>{
    const link=document.createElement("a");link.href=wisdomPosters[quoteIndex];link.download="sanatana-hub-buddha-wisdom-"+(quoteIndex+1)+".png";document.body.appendChild(link);link.click();link.remove();
  });
  $("shareQuote").addEventListener("click",async()=>{
    const imageUrl=new URL(wisdomPosters[quoteIndex],location.href).href;
    try{
      const response=await fetch(imageUrl);const blob=await response.blob();
      const file=new File([blob],"sanatana-hub-buddha-wisdom-"+(quoteIndex+1)+".png",{type:"image/png"});
      if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"SANATANA HUB Daily Wisdom"});return;}
    }catch(error){}
    window.open("https://wa.me/?text="+encodeURIComponent("SANATANA HUB • Daily Wisdom\n"+imageUrl),"_blank","noopener");
  });
  renderWisdomQuote();

  // Daily Good Morning greeting slider: show one poster at a time.
  const goodMorningPosters=[
    "file_0000000037b8820abc80fbe719bfa2fc.png",
    "file_0000000052b88210899255a68b8d5dcb.png",
    "file_000000005fac820abdec653e27ea75ef.png",
    "file_00000000663c8210b42ab4683a4aff5b.png",
    "file_000000007714820aa1c8d44999fe57a4.png",
    "file_00000000a8908210ae07eec95f4a09ef.png",
    "file_00000000eff0820a95e964c8c44d2bba.png"
  ];
  let goodMorningIndex=0;
  const goodMorningSlide=$("goodMorningSlide");
  function renderGoodMorning(){
    if(!goodMorningSlide)return;
    const src=goodMorningPosters[goodMorningIndex];
    goodMorningSlide.replaceChildren();
    const img=document.createElement("img");
    img.src=src;img.alt="SANATANA HUB Good Morning greeting "+(goodMorningIndex+1);img.loading="eager";
    goodMorningSlide.appendChild(img);
    $("goodMorningCounter").textContent=(goodMorningIndex+1)+" / "+goodMorningPosters.length;
    $("downloadGoodMorning").href=src;
    $("downloadGoodMorning").download="sanatana-hub-good-morning-"+(goodMorningIndex+1)+".png";
  }
  $("previousGoodMorning").addEventListener("click",()=>{
    goodMorningIndex=(goodMorningIndex+goodMorningPosters.length-1)%goodMorningPosters.length;
    renderGoodMorning();
  });
  $("nextGoodMorning").addEventListener("click",()=>{
    goodMorningIndex=(goodMorningIndex+1)%goodMorningPosters.length;
    renderGoodMorning();
  });
  $("shareGoodMorning").addEventListener("click",async()=>{
    const src=goodMorningPosters[goodMorningIndex];
    const imageUrl=new URL(src,location.href).href;
    try{
      const response=await fetch(imageUrl);
      const blob=await response.blob();
      const file=new File([blob],"sanatana-hub-good-morning-"+(goodMorningIndex+1)+".png",{type:"image/png"});
      if(navigator.canShare&&navigator.canShare({files:[file]})){
        await navigator.share({files:[file],title:"SANATANA HUB Good Morning"});return;
      }
    }catch(error){}
    window.open("https://wa.me/?text="+encodeURIComponent("Good Morning 🌸\nSANATANA HUB\n"+imageUrl),"_blank","noopener");
  });
  renderGoodMorning();

  buildDailyGallery();

  applyLanguage();
  syncDateUrl();
  updateDetails();
  renderCalendar();
  loadReference();

  // Repaint the selected date when a saved PWA page is restored from the back-forward cache.
  window.addEventListener("pageshow", () => {
    updateDetails();
    renderCalendar();
  });

  // Keep the selected calendar date aligned with India local date at midnight.
  let lastIndiaDate = getIndiaToday().getTime();
  window.setInterval(() => {
    const today = getIndiaToday();
    if (today.getTime() !== lastIndiaDate) {
      lastIndiaDate = today.getTime();
      if (today >= firstSupportedDate && today <= lastSupportedDate) {
        selectedDate = today;
        shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        updateDetails();
        renderCalendar();
      }
    }
  }, 30000);
})();