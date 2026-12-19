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

  function updateDetails() {
    const d = selectedDate;
    $("selectedFullDate").textContent = monthsTe[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
    $("weekday").textContent = weekdaysTe[d.getDay()];
    $("paksha").textContent = "ధృవీకరణ పెండింగ్";
    $("tithi").textContent = "ధృవీకరణ పెండింగ్";
    $("nakshatra").textContent = "ధృవీకరణ పెండింగ్";
    $("dataMessage").textContent = city.options[city.selectedIndex].text + " నగరానికి ఈ తేదీకి సంబంధించిన తిథి, నక్షత్రం, యోగం, కరణం మరియు సమయాల ధృవీకరణ ఇంకా పూర్తికాలేదు. నిర్ధారించని వివరాలను చూపించడం లేదు.";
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
})();