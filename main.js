const dom = (function () {
    const body = document.querySelector("body");
    const searchBoxInput = document.getElementById("search-box-input");
    const currentTemp = document.getElementById("current-temp");
    const showBtn = document.getElementById("show-btn");
    const todayDiv = document.getElementById("today-div");
    const displayWeatherTable = document.getElementById("display-weather-table");
    const form = document.querySelector("form");
    const unitSelect = document.getElementById("unit-select");
    const gifDiv = document.getElementById("gif-div");

    return {
        body,
        searchBoxInput,
        currentTemp,
        showBtn,
        displayWeatherTable,
        todayDiv,
        form,
        unitSelect,
        gifDiv,
    }
})();

const cache = (function () {
    let days = [];
    let objectDays = [];
    let unitGroup = "metric";
    let showBtnClicked = false;
    let todayExtracted = false;
    let gifType = "warm";
    let giphyApi = "7f76VAceszuTDsRjJsEPQUSEGPSVa2c9";

    return {
        days,
        objectDays,
        unitGroup,
        showBtnClicked,
        gifType,
        giphyApi,
    }
})();

async function fetchWeather() {
    try {
        const location = dom.searchBoxInput.value.toLowerCase();
        const response = await fetch(`https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}?unitGroup=${cache.unitGroup}&key=VTWVWRHBG8SEW39KRZS6TG4N2`);

        if (!response.ok) {
            throw new Error(`Error Status: ${response.status}`);
        }
        
        const dataJson = response.json();
        return dataJson;
    } catch(e) {
        console.error(e);
    } 
}

async function storeDays() {
    try {
        const data = await fetchWeather()

        const [today, day2, day3, day4, day5] = data.days;
        cache.days = [today, day2, day3, day4, day5];
    } catch (e) {
        console.error(e);
    }
}

async function makeDayObjects () {
    await storeDays();
    cache.days.forEach(day => {
        const dayObject = new Object();

        dayObject.date = day.datetime;
        dayObject.temp = day.temp;
        dayObject.feelsLike = day.feelslike;
        dayObject.tempMax = day.tempmax;
        dayObject.tempMin = day.tempmin;
        dayObject.description = day.description;

        cache.objectDays.push(dayObject);
    });
}


async function display() {
    await makeDayObjects();
    changeTheme();

    const days = cache.objectDays;
    const table = dom.displayWeatherTable;

    table.innerHTML = "";
    cache.objectDays = [];
    

    //Today
    if (days.length == 5) {
        const today = days.shift();
        const todayDiv = dom.todayDiv;
        todayDiv.innerHTML = "";
        const todayDate = document.createElement("p");
        const todayTemp = document.createElement("p");
        const todayFeelsLike = document.createElement("p");
        const todayTempMax = document.createElement("p");
        const todayTempMin = document.createElement("p");

        todayDate.textContent = `Date: Today`;
        todayTemp.textContent = "Current Temperature: " + today.temp;
        todayFeelsLike.textContent = "Feels Like: " + today.feelsLike;
        todayTempMax.textContent = "Max Temperature: " + today.tempMax;
        todayTempMin.textContent = "Min Temperature: " + today.tempMin;

        todayDiv.appendChild(todayDate);
        todayDiv.appendChild(todayTemp);
        todayDiv.appendChild(todayFeelsLike);
        todayDiv.appendChild(todayTempMax);
        todayDiv.appendChild(todayTempMin);
    }

    //days 2-5
    table.innerHTML = "<tr><th>Date</th><th>Temperature</th><th>Feels Like</th><th>Max</th><th>Min</th></tr>";
    days.forEach(day => {
        const tr = document.createElement("tr");
        const date = document.createElement("td");
        const temp = document.createElement("td");
        const feelsLike = document.createElement("td");
        const tempMax = document.createElement("td");
        const tempMin = document.createElement("td");

        date.textContent = day.date;
        temp.textContent = day.temp;
        feelsLike.textContent = day.feelsLike;
        tempMax.textContent = day.tempMax;
        tempMin.textContent = day.tempMin;

        tr.appendChild(date);
        tr.appendChild(temp);
        tr.appendChild(feelsLike);
        tr.appendChild(tempMax);
        tr.appendChild(tempMin);
        table.appendChild(tr);
    })

    updateGif();
}

function changeUnit() {
    const unitGroup = dom.unitSelect.value;
    cache.unitGroup = unitGroup;
    
    display();
}

function changeTheme() {
    const unitGroup = cache.unitGroup;
    const days = cache.objectDays;
    const todayTemp = days[0].temp;

    let min, max;
    if (unitGroup == "us") {
        min = 65;
        max = 80;
    } else {
        min = 20;
        max = 30;
    }

    if (todayTemp < min) {
        dom.body.classList = "cold";
        cache.gifType = "cold";
    } else if (todayTemp > max) {
        dom.body.classList = "hot";
        cache.gifType = "hot";
    } else {
        dom.body.classList = "warm";
        cache.gifType = "warm";
    }
}

async function fetchGif() {
    const gifType = cache.gifType;
    const giphyApi = cache.giphyApi;
    
    const response = await fetch(`https://api.giphy.com/v1/gifs/translate?api_key=${giphyApi}&s=${gifType}`);
    const gif = await response.json();
    return gif;
}

async function updateGif() {
    fetchGif().then(gif => {
        dom.gifDiv.style.backgroundImage = `url(${gif.data.images.original.url})`;
    });
}



//events
dom.showBtn.addEventListener("click", (e) => {
    e.preventDefault();
    display();
    cache.showBtnClicked = true;
});

dom.unitSelect.addEventListener("input", () => {
    cache.showBtnClicked ? changeUnit() : "something";
});