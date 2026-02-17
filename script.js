document.addEventListener("DOMContentLoaded", () => {

  const dtrForm = document.getElementById("dtrForm");
  const date = document.getElementById("date");
  const name = document.getElementById("name");
  const remarks = document.getElementById("remarks");

  const dtrTable = document.getElementById("dtrTable");
  const mobileCards = document.getElementById("mobileCards");
  const search = document.getElementById("search");

  const clearBtn = document.getElementById("clearBtn");
  const deleteAllBtn = document.getElementById("deleteAllBtn");
  const overallHoursEl = document.getElementById("overallHours");

  const toggleBtn = document.getElementById("toggleRecords");
  const tableWrap = document.querySelector(".tableWrap");
  const exportPDFBtn = document.getElementById("exportPDF");

  let dtrRecords = JSON.parse(localStorage.getItem("dtrRecords")) || [];
  let editIndex = null;

  // Modal Elements
  const editModal = document.getElementById("editModal");
  const closeModal = document.querySelector(".modal .close");
  const editForm = document.getElementById("editForm");
  const editDate = document.getElementById("editDate");
  const editName = document.getElementById("editName");
  const editTimeIn = document.getElementById("editTimeIn");
  const editTimeOut = document.getElementById("editTimeOut");
  const editRemarks = document.getElementById("editRemarks");
  let editModalIndex = null;

  // Storage
  function saveToStorage() {
    localStorage.setItem("dtrRecords", JSON.stringify(dtrRecords));
  }

  // Time utilities
  function computeHours(inTime, outTime) {
    if (!inTime || !outTime) return "0.00";
    let [ih, im] = inTime.split(":").map(Number);
    let [oh, om] = outTime.split(":").map(Number);
    let inM = ih * 60 + im;
    let outM = oh * 60 + om;
    if (outM < inM) outM += 24 * 60;
    return ((outM - inM) / 60).toFixed(2);
  }

  function formatTime12(time24) {
    if (!time24) return "";
    let [h, m] = time24.split(":").map(Number);
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${m.toString().padStart(2,"0")} ${ampm}`;
  }

  function getCurrentTime24() {
    const now = new Date();
    return `${now.getHours().toString().padStart(2,"0")}:${now.getMinutes().toString().padStart(2,"0")}`;
  }

  // BUTTON ONLY - Time In
  document.getElementById("btnTimeIn").addEventListener("click", () => {
    const currentTime = getCurrentTime24();
    const today = new Date().toISOString().slice(0,10); // YYYY-MM-DD

    const nameVal = name.value.trim();
    if (!nameVal) return alert("Please enter your name first!");

    const newRecord = {
      date: today,
      name: nameVal,
      timeIn: currentTime,
      timeOut: "",
      remarks: remarks.value.trim()
    };

    dtrRecords.push(newRecord);
    saveToStorage();
    renderTable();
    alert(`Time In saved for ${nameVal} at ${formatTime12(currentTime)}`);
    remarks.value = ""; // clear remarks after Time In
  });

  // BUTTON ONLY - Time Out
  document.getElementById("btnTimeOut").addEventListener("click", () => {
    const lastPending = dtrRecords.slice().reverse().find(r => !r.timeOut);
    const currentTime = getCurrentTime24();

    if (lastPending) {
      lastPending.timeOut = currentTime;
      saveToStorage();
      renderTable();
      alert(`Time Out saved for ${lastPending.name} at ${formatTime12(currentTime)}`);
    } else {
      alert("No pending Time In record found!");
    }
  });

  // Toggle hide/unhide
  toggleBtn.addEventListener("click", () => {
    const isHidden = tableWrap.style.display === "none" && mobileCards.style.display === "none";
    if (isHidden) {
      if (window.innerWidth <= 650) mobileCards.style.display = "flex";
      else tableWrap.style.display = "block";
      toggleBtn.textContent = "Hide Records";
    } else {
      tableWrap.style.display = "none";
      mobileCards.style.display = "none";
      toggleBtn.textContent = "Show Records";
    }
  });

  window.addEventListener("resize", () => {
    if (tableWrap.style.display !== "none" && window.innerWidth <= 650) {
      tableWrap.style.display = "none";
      mobileCards.style.display = "flex";
    } else if (tableWrap.style.display !== "none" && window.innerWidth > 650) {
      tableWrap.style.display = "block";
      mobileCards.style.display = "none";
    }
  });

  // Render Table
  function renderTable(records = dtrRecords) {
    dtrTable.innerHTML = "";
    let overall = 0;
    if (records.length === 0) {
      dtrTable.innerHTML = `<tr><td colspan="7" style="padding:18px;color:#666;">No records found.</td></tr>`;
      overallHoursEl.textContent = "0.00";
      mobileCards.innerHTML = "<p style='text-align:center;color:#666;'>No records found.</p>";
      return;
    }

    records.forEach((record,index)=>{
      const total = computeHours(record.timeIn, record.timeOut);
      overall += Number(total);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${record.date}</td>
        <td>${record.name}</td>
        <td>${formatTime12(record.timeIn)}</td>
        <td>${formatTime12(record.timeOut)}</td>
        <td>${total}</td>
        <td>${record.remarks || ""}</td>
        <td>
          <div class="actionBtns">
            <button class="editBtn" data-index="${index}">Edit</button>
            <button class="deleteBtn" data-index="${index}">Delete</button>
          </div>
        </td>`;
      dtrTable.appendChild(row);
    });

    overallHoursEl.textContent = overall.toFixed(2);
    renderMobileCards(records);
  }

  // Mobile Cards
  function renderMobileCards(records=dtrRecords){
    mobileCards.innerHTML = "";
    if(records.length===0) return;
    records.forEach((record,index)=>{
      const total = computeHours(record.timeIn,record.timeOut);
      const card = document.createElement("div");
      card.className = "dtrCard";
      card.innerHTML = `
        <div class="cardTop">
          <span>${record.name}</span>
          <span>${record.date}</span>
        </div>
        <div class="infoGrid">
          <div class="infoBox"><span>Time In</span><strong>${formatTime12(record.timeIn)}</strong></div>
          <div class="infoBox"><span>Time Out</span><strong>${formatTime12(record.timeOut)}</strong></div>
          <div class="infoBox"><span>Total Hours</span><strong>${total}</strong></div>
        </div>
        ${record.remarks?`<div class="remarks"><strong>Remarks:</strong> ${record.remarks}</div>`:""}
        <div class="cardActions">
          <button class="editBtn" data-index="${index}">Edit</button>
          <button class="deleteBtn" data-index="${index}">Delete</button>
        </div>`;
      mobileCards.appendChild(card);
    });
  }

  // Table buttons
  function handleButtons(e){
    const btn = e.target;
    if(!btn.classList.contains("editBtn") && !btn.classList.contains("deleteBtn")) return;
    const index = btn.getAttribute("data-index");
    const record = dtrRecords[index];

    if(btn.classList.contains("editBtn")){
      editDate.value = record.date;
      editName.value = record.name;
      editTimeIn.value = record.timeIn;
      editTimeOut.value = record.timeOut;
      editRemarks.value = record.remarks;
      editModalIndex = index;
      editModal.style.display = "block";
    }

    if(btn.classList.contains("deleteBtn")){
      if(confirm("Delete this record?")){
        dtrRecords.splice(index,1);
        saveToStorage();
        renderTable();
      }
    }
  }

  dtrTable.addEventListener("click", handleButtons);
  mobileCards.addEventListener("click", handleButtons);

  // Modal close
  closeModal.addEventListener("click", () => { editModal.style.display = "none"; });
  window.addEventListener("click", (e) => { if(e.target===editModal) editModal.style.display = "none"; });

  // Edit modal submit
  editForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    const updatedRecord = {
      date: editDate.value,
      name: editName.value.trim(),
      timeIn: editTimeIn.value,
      timeOut: editTimeOut.value,
      remarks: editRemarks.value.trim()
    };
    if(editModalIndex !== null){
      dtrRecords[editModalIndex] = updatedRecord;
      editModalIndex = null;
    }
    saveToStorage();
    renderTable();
    editModal.style.display = "none";
  });

  // Delete all & clear
  clearBtn.addEventListener("click", ()=>{ name.value=""; remarks.value=""; });
  deleteAllBtn.addEventListener("click", ()=>{
    if(dtrRecords.length && confirm("Delete ALL records?")){
      dtrRecords = [];
      saveToStorage();
      renderTable();
    }
  });

 // Export PDF
if (exportPDFBtn) {
  exportPDFBtn.addEventListener("click", () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF("p", "pt", "a4");

    const empName = "SABANAL, LORELYN";

    // --- 1. CALCULATE TOTAL HOURS ---
    // This assumes computeHours returns a number or a string that can be parsed
    const totalHoursSum = dtrRecords.reduce((sum, r) => {
      const hours = parseFloat(computeHours(r.timeIn, r.timeOut)) || 0;
      return sum + hours;
    }, 0);

    // --- Header Section ---
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Civil Service Form No. 48", 40, 40);
    
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("DAILY TIME RECORD", 300, 60, { align: "center" });

    // --- Personal Info Section ---
    doc.setFontSize(11);
    doc.text(empName, 300, 82, { align: "center" }); 
    doc.line(150, 85, 450, 85);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("(Name)", 300, 95, { align: "center" });

    doc.setFontSize(10);
    doc.text("For the month of:", 40, 115);
    doc.line(120, 115, 250, 115); 
    
    doc.text("Official hours for arrival and departure:", 40, 130);
    doc.line(220, 130, 350, 130);

    // --- Table Preparation ---
    const headers = [["Date", "Arrival", "Departure", "Arrival", "Departure", "Total Hours", "Remarks"]];
    const data = dtrRecords.map(r => [
      r.date, 
      formatTime12(r.timeIn), 
      "12:00 PM", 
      "1:00 PM", 
      formatTime12(r.timeOut), 
      computeHours(r.timeIn, r.timeOut), 
      r.remarks || ""
    ]);

    // --- 2. ADD TOTAL ROW TO DATA ---
    data.push([
      { content: 'TOTAL HOURS', colSpan: 5, styles: { halign: 'right', fontStyle: 'bold' } },
      { content: totalHoursSum.toFixed(2), styles: { fontStyle: 'bold' } },
      ""
    ]);

    // --- Generate Table ---
    doc.autoTable({
      head: headers,
      body: data,
      startY: 150,
      theme: 'grid',
      styles: { fontSize: 8, halign: 'center' },
      headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], lineWidth: 1 },
      columnStyles: {
        0: { cellWidth: 60 },
        5: { fontStyle: 'bold' }
      }
    });

    // --- Footer Section ---
    const finalY = doc.lastAutoTable.finalY;
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("I certify on my honor that the above is a true and correct report of the hours of work", 40, finalY + 30);
    doc.text("performed, record of which was made daily at the time of arrival and departure from office.", 40, finalY + 42);

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(empName, 300, finalY + 75, { align: "center" }); 
    doc.line(180, finalY + 78, 420, finalY + 78); 
    
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text("Signature of Employee", 300, finalY + 90, { align: "center" });

    doc.text("Verified as to the prescribed office hours:", 40, finalY + 115);
    doc.line(180, finalY + 140, 420, finalY + 140); 
    doc.text("In Charge", 300, finalY + 152, { align: "center" });

    doc.save("Sabanal_DTR_Official.pdf");
  });
}


  renderTable();
});
