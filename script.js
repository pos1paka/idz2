const holidays = new Set();
const getVal = (id) => document.getElementById(id).value;
const setVal = (id, v) => document.getElementById(id).value = v;
const toDate = (str) => new Date(str);
const toStr = (d) => d.toISOString().split('T')[0];

function updateUI() {
    const mode = document.querySelector('input[name="mode"]:checked').value;
    document.getElementById('start').disabled = (mode === 'startDate');
    document.getElementById('days').disabled = (mode === 'duration');
    document.getElementById('end').disabled = (mode === 'endDate');
    
    if(mode === 'startDate') setVal('start', '');
    if(mode === 'duration') setVal('days', '');
    if(mode === 'endDate') setVal('end', '');
}

function addHoliday() {
    const date = getVal('holidayDate');
    if (date) {
        holidays.add(date);
        renderHolidays();
        setVal('holidayDate', '');
    }
}

function renderHolidays() {
    const list = document.getElementById('holidayList');
    list.innerHTML = Array.from(holidays)
        .map(d => `<span class="holiday-item" onclick="holidays.delete('${d}'); renderHolidays()">❌ ${d}</span>`)
        .join('');
}

function calc() {
    const mode = document.querySelector('input[name="mode"]:checked').value;
    const resBox = document.getElementById('res');
    const warnBox = document.getElementById('warn');
    const warnings = [];
    
    resBox.style.display = 'none';
    warnBox.style.display = 'none';

    let sDate = getVal('start') ? toDate(getVal('start')) : null;
    let eDate = getVal('end') ? toDate(getVal('end')) : null;
    let dur = getVal('days') ? parseInt(getVal('days')) : 0;

    if (mode === 'endDate') {
        if (!sDate || !dur) return alert("Введіть дату початку і тривалість");
        
        let count = 0;
        let curr = new Date(sDate);

        if (curr.getDay() === 0) warnings.push("Початок у неділю!");

        while (count < dur) {
            if (!holidays.has(toStr(curr))) count++;
            
            if (count < dur) curr.setDate(curr.getDate() + 1);
        }

        if (curr.getDay() === 0) warnings.push("Кінець у неділю!");
        
        setVal('end', toStr(curr));
        resBox.innerText = `Дата завершення: ${toStr(curr)}`;
    }

    else if (mode === 'duration') {
        if (!sDate || !eDate) return alert("Введіть дві дати");
        if (sDate > eDate) return alert("Дата початку пізніше за кінець!");

        if (sDate.getDay() === 0) warnings.push("Початок у неділю!");
        if (eDate.getDay() === 0) warnings.push("Кінець у неділю!");

        let count = 0;
        let curr = new Date(sDate);

        while (curr <= eDate) {
            if (!holidays.has(toStr(curr))) count++;
            curr.setDate(curr.getDate() + 1);
        }

        setVal('days', count);
        resBox.innerText = `Тривалість: ${count} днів`;
    }

    else if (mode === 'startDate') {
        if (!eDate || !dur) return alert("Введіть кінець і тривалість");
        
        let count = 0;
        let curr = new Date(eDate);

        if (curr.getDay() === 0) warnings.push("Кінець у неділю!");

        while (count < dur) {
            if (!holidays.has(toStr(curr))) count++;
            if (count < dur) curr.setDate(curr.getDate() - 1); // Йдемо назад
        }

        if (curr.getDay() === 0) warnings.push("Початок у неділю!");

        setVal('start', toStr(curr));
        resBox.innerText = `Дата початку: ${toStr(curr)}`;
    }

    resBox.style.display = 'block';
    
    if (warnings.length > 0) {
        warnBox.innerHTML = warnings.join('<br>');
        warnBox.style.display = 'block';
    }
}

updateUI();