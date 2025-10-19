let tempUnit = "celsius";
let windUnit = "kmh";
let precipitationUnit = "mm";
function mainFunction() {
    navigator.geolocation.getCurrentPosition((position) => {
        currentTemp(position.coords.latitude, position.coords.longitude, tempUnit)
        currentWeather(position.coords.latitude, position.coords.longitude, tempUnit, windUnit, precipitationUnit)
        weekForecast(position.coords.latitude, position.coords.longitude, tempUnit, windUnit, precipitationUnit)
        dayForecast(position.coords.latitude, position.coords.longitude, tempUnit)
    })
}
mainFunction();









async function searchedLocation(searchName) {
    let searchedLocationCordsResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${searchName}&count=1&language=en&format=json`);
    let searchedLocationCordsObject = await searchedLocationCordsResponse.json();


    console.log(searchedLocationCordsObject)


    currentTemp(searchedLocationCordsObject.results[0].latitude, searchedLocationCordsObject.results[0].longitude, tempUnit)
    currentWeather(searchedLocationCordsObject.results[0].latitude, searchedLocationCordsObject.results[0].longitude, tempUnit, windUnit, precipitationUnit)
    weekForecast(searchedLocationCordsObject.results[0].latitude, searchedLocationCordsObject.results[0].longitude, tempUnit, windUnit, precipitationUnit)
    dayForecast(searchedLocationCordsObject.results[0].latitude, searchedLocationCordsObject.results[0].longitude, tempUnit)
}
let searchInputField = document.querySelector(".search-box input");
let searchButton = document.querySelector(".search-box .search-btn");


searchButton.onclick =  function() {
    searchedLocation(searchInputField.value);
};



















function getCurrentDate(rawDate) {
const date = new Date(rawDate);

const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
}).format(date);


return formattedDate;
}



async function currentTemp(lat, long, tempUnit) {
    // getting user country/city
    let geologicalResponse = await fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${long}&limit=1&appid=7a82de78ec423f0dc01c257c7939f9a0`)
    let areaName = await geologicalResponse.json()


    // setting user country

    document.querySelector(".grid .current-day .current-day-time .location").innerText = `${areaName[0].country}, ${areaName[0].name}`;



    // getting current weather object
    let currentWeatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current=temperature_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m,relative_humidity_2m&temperature_unit=${tempUnit}`);
    let currentWeather = await currentWeatherResponse.json();
    console.log(currentWeather)


    // setting current date
    document.querySelector(".grid .current-day .current-day-time .time").innerText = getCurrentDate(currentWeather.current.time);



    // setting current temp
    document.querySelector(".grid .current-day .temp p").innerHTML = `${Math.round(currentWeather.current.temperature_2m)}&deg;`;

    // change img src depending on weather code
    codeToImage(document.querySelector(".grid .current-day .temp img"), currentWeather.current.weather_code);
}





async function currentWeather(lat, long, tempUnit, windUnit, precipitationUnit) {
    // getting weather object
    let currentWeatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current=temperature_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m,relative_humidity_2m&wind_speed_unit=${windUnit}&temperature_unit=${tempUnit}&precipitation_unit=${precipitationUnit}`);
    let currentWeather = await currentWeatherResponse.json();


    // getting parent weather element
    let weatherParentElement = document.querySelector(".grid .weather");

    weatherParentElement.querySelector(".feels-like .stat-number").innerHTML = currentWeather.current.apparent_temperature + "&deg;";
    weatherParentElement.querySelector(".humidity .stat-number").innerHTML = currentWeather.current.relative_humidity_2m + "%";
    weatherParentElement.querySelector(".wind .stat-number").innerHTML = currentWeather.current.wind_speed_10m + `<span> ${windUnit === "kmh" ? " km/hr" : " mph"}</span>`;
    weatherParentElement.querySelector(".perceptation .stat-number").innerHTML = currentWeather.current.precipitation + `<span> ${precipitationUnit}</span>`;
}



async function weekForecast(lat, long, tempUnit, windUnit, precipitationUnit) {
    // timezone, week days, date object
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const weekDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    let dateObject = new Date();


    // week api
    let weekForecastResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_sum,wind_speed_10m_max&current=weather_code,wind_speed_10m&timezone=${timeZone}&wind_speed_unit=${windUnit}&temperature_unit=${tempUnit}&precipitation_unit=${precipitationUnit}`);
    let weekForecastObject = await weekForecastResponse.json();
console.log(weekForecastObject)

    let daysElements = document.querySelectorAll(".days .day");

    let currentDayNumber = dateObject.getDay();
    console.log(currentDayNumber)
    for (let i = 0; i < 7; i++) {
        let weekDay = weekDays[currentDayNumber]
        currentDayNumber++;

        daysElements[i].querySelector("p.day-header").innerText = weekDay;
        daysElements[i].querySelector(".max-temp").innerHTML = Math.round(weekForecastObject.daily.temperature_2m_max[i]) + "&deg;";
        daysElements[i].querySelector(".min-temp").innerHTML = Math.round(weekForecastObject.daily.temperature_2m_min[i]) + "&deg;";
        daysElements[i].querySelector(".feels-like p span").innerHTML = `${Math.round(weekForecastObject.daily.apparent_temperature_min[i])}&deg; - ${Math.round(weekForecastObject.daily.apparent_temperature_max[i])}&deg;`;
        daysElements[i].querySelector(".wind p span").innerHTML = `${weekForecastObject.daily.wind_speed_10m_max[i]} <span>${windUnit === "kmh" ? " km/hr" : " mph"}</span>`;
        daysElements[i].querySelector(".perceptation p span").innerHTML = `${weekForecastObject.daily.precipitation_sum[i]} <span>${precipitationUnit}</span>`
        codeToImage(daysElements[i].querySelector("img.day-icon"), weekForecastObject.daily.weather_code[i])




        if (currentDayNumber === 7) {
            currentDayNumber = 0;
        }
    }
}



// mange day-info element
let allDays = document.querySelectorAll(".days .day");
allDays.forEach((day) => {
    day.addEventListener("mouseenter", (eventObj) => {
        let dayInfoElement = day.querySelector(".day-info");


        setTimeout(() => {
            let dayInfoElementCords = dayInfoElement.getBoundingClientRect();
            
            if (dayInfoElementCords.left < 100 && window.innerWidth > 900) {
                dayInfoElement.style.left = "200px";
            }
        }, 100)
    })


    day.addEventListener("mouseleave", (eventObj) => {
        day.querySelector(".day-info").style.left = "0px";
        day.querySelector(".day-info").removeAttribute("style");
    })
})














async function dayForecast(lat, long, tempUnit) {

    document.querySelector(".hour-forecast .hours").innerHTML = "";



    window.onload = () => {
        document.querySelector(".hour-forecast .hours").style.transform = "translateY(0px)"
    }






    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    let dayForecastResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&hourly=temperature_2m,weather_code&timezone=${timeZone}&temperature_unit=${tempUnit}`);
    let dayForecastObject = await dayForecastResponse.json();
    const weekDays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];


    console.log(dayForecastObject);

    let meridiem = "AM";
    for (let i = 0; i < dayForecastObject.hourly.time.length; i++) {
        
        let dateObject = new Date(dayForecastObject.hourly.time[i]);
        let rawHour = dateObject.getHours();
        let hour = rawHour === 0 ? "00:00" : `${rawHour}:00`;
        

        let rawDayWeek = dateObject.getDay();
        let DayWeek = weekDays[rawDayWeek]

        // DOM ELEMENT HOUR

        // main container
        let hourContainer = document.createElement("div");
        hourContainer.classList.add("hour");
        hourContainer.setAttribute('data-weekday', DayWeek);


        // left side (p and img)
        let LeftContainer = document.createElement("div");
        LeftContainer.classList.add("left");

        // image weather icon
        let weatherIcon = document.createElement("img");
        codeToImage(weatherIcon, dayForecastObject.hourly.weather_code[i]);
        LeftContainer.append(weatherIcon);

        // p element time
        let timeElement = document.createElement("p");
        timeElement.innerText = hour;
        LeftContainer.append(timeElement);

        hourContainer.append(LeftContainer);
        // END LEFT CONTAINER



        // right container
        let rightContainer = document.createElement("div");
        rightContainer.classList.add("right");
        rightContainer.innerHTML = `${Math.round(dayForecastObject.hourly.temperature_2m[i])}&deg;`;

        hourContainer.append(rightContainer);
        // END RIGHT CONTAINER


        document.querySelector(".hour-forecast .hours").append(hourContainer);
    }


    // select logic
    let currentDateObject = new Date();

    let selectHeaderButton = document.querySelector(".hour-forecast .hour-forecast-header .select-button .select-header");
    selectHeaderButton.dataset.currentDay = `${weekDays[currentDateObject.getDay()]}`;
    selectHeaderButton.querySelector("p").innerText = selectHeaderButton.dataset.currentDay;



    let hoursOfTheDay = document.querySelectorAll(`.hour-forecast .hours .hour[data-weekday="${selectHeaderButton.dataset.currentDay}"]`);

    hoursOfTheDay.forEach((hourElement) => {
        hourElement.style.display = "flex";
    })
}











// simple show/hide ul li on click on select button and change hours of the day
document.querySelector(".hour-forecast .hour-forecast-header .select-button").onclick = () => {
    document.querySelector(".hour-forecast .hour-forecast-header .select-button").classList.toggle("pressed");


let liDays = document.querySelectorAll(".hour-forecast .hour-forecast-header .select-button ul.select-options li");
let allHoursElements = document.querySelectorAll(".hour-forecast .hours .hour");
    liDays.forEach((liElement) => {
    liElement.addEventListener("click", () => {

        let selectHeaderButton = document.querySelector(".hour-forecast .hour-forecast-header .select-button .select-header");
        selectHeaderButton.dataset.currentDay = `${liElement.dataset.day}`;
        selectHeaderButton.querySelector("p").innerText = selectHeaderButton.dataset.currentDay;


        allHoursElements.forEach((hourElement) => {
            if (hourElement.dataset.weekday === liElement.dataset.day) {
                hourElement.style.display = "flex";
            } else {
                hourElement.style.display = "none";
            }
        })
    })
})
}










function codeToImage(img, code) {

    const wmoWeatherCodes = {
    0: "icon-clear",
    1: "icon-partly-cloudy",
    2: "icon-partly-cloudy",
    3: "icon-overcast",
    45: "icon-fog",
    48: "icon-fog",
    51: "icon-drizzle",
    53: "icon-drizzle",
    55: "icon-drizzle",
    61: "icon-rain",
    63: "icon-rain",
    65: "icon-rain",
    71: "icon-snow",
    73: "icon-snow",
    75: "icon-snow",
    80: "icon-rain",
    99: "icon-storm"
};

img.src = wmoWeatherCodes[code] ? `assets/images/${wmoWeatherCodes[code]}.webp` : `assets/images/icon-error.svg`;


}













// settings aside
let asideSettingsButton = document.querySelector(".header .units");

asideSettingsButton.addEventListener("click", (eventObj) => {
    document.querySelector(".header .units .units-content").classList.add("show");


    if (eventObj.target.classList.contains("option")) {
        eventObj.target.parentElement.querySelector(".checked").classList.remove("checked");
        eventObj.target.classList.add("checked");

        if (eventObj.target.parentElement.classList.contains("temprature-units")) {
            tempUnit = eventObj.target.dataset.optionTemp;
        } else if (eventObj.target.parentElement.classList.contains("windspeed-units")) {
            windUnit = eventObj.target.dataset.optionWind;
            let allWindUnits = document.querySelectorAll(".stat-number.wind span");;
        } else if (eventObj.target.parentElement.classList.contains("preceptation-units")) {
            precipitationUnit = eventObj.target.dataset.optionPreceptation;
        }
    }







    if (eventObj.target.classList.contains("save")) {
        mainFunction();
        document.querySelector(".header .units .units-content").classList.remove("show");
    }
})


