let conversionHistory = JSON.parse(localStorage.getItem('tempConversionHistory')) || [];

function convertTemperature() {
    const tempInput = document.getElementById('temperature');
    const resultElement = document.getElementById('result');
    const errorElement = document.getElementById('error');
    const selectedUnit = document.querySelector('input[name="unit"]:checked').value;
    const tempIcon = document.querySelector('.temp-icon');
    
    const temp = parseFloat(tempInput.value);
    
    // Validation
    if (isNaN(temp) || tempInput.value.trim() === '') {
        errorElement.classList.add('show');
        tempInput.style.borderColor = '#ff4757';
        setTimeout(() => {
            errorElement.classList.remove('show');
            tempInput.style.borderColor = '#e0e0e0';
        }, 3000);
        return;
    }
    
    let result = '';
    let fromUnit = '';
    let toUnit1 = '';
    let toUnit2 = '';
    let value1 = 0;
    let value2 = 0;
    
    // Conversion logic
    if (selectedUnit === 'celsius') {
        fromUnit = '°C';
        toUnit1 = '°F';
        toUnit2 = 'K';
        value1 = (temp * 9/5) + 32;
        value2 = temp + 273.15;
        result = `${value1.toFixed(2)}°F | ${value2.toFixed(2)}K`;
    } else if (selectedUnit === 'fahrenheit') {
        fromUnit = '°F';
        toUnit1 = '°C';
        toUnit2 = 'K';
        value1 = (temp - 32) * 5/9;
        value2 = value1 + 273.15;
        result = `${value1.toFixed(2)}°C | ${value2.toFixed(2)}K`;
    } else if (selectedUnit === 'kelvin') {
        fromUnit = 'K';
        toUnit1 = '°C';
        toUnit2 = '°F';
        value1 = temp - 273.15;
        value2 = (value1 * 9/5) + 32;
        result = `${value1.toFixed(2)}°C | ${value2.toFixed(2)}°F`;
    }
    
    // Animate result
    resultElement.classList.remove('animate');
    void resultElement.offsetWidth; // Trigger reflow
    resultElement.classList.add('animate');
    resultElement.textContent = result;
    
    // Change temp icon based on temperature
    if ((selectedUnit === 'celsius' && temp < 0) || 
        (selectedUnit === 'fahrenheit' && temp < 32) || 
        (selectedUnit === 'kelvin' && temp < 273.15)) {
        tempIcon.textContent = '❄️';
        tempIcon.style.color = '#4fc3f7';
    } else if ((selectedUnit === 'celsius' && temp > 30) || 
               (selectedUnit === 'fahrenheit' && temp > 86) || 
               (selectedUnit === 'kelvin' && temp > 303.15)) {
        tempIcon.textContent = '🔥';
        tempIcon.style.color = '#ff7043';
    } else {
        tempIcon.textContent = '🌡️';
        tempIcon.style.color = '#42a5f5';
    }
    
    // Add to history
    addToHistory(temp, fromUnit, value1, toUnit1, value2, toUnit2);
    
    // Show history container if not empty
    if (conversionHistory.length > 0) {
        document.getElementById('historyContainer').style.display = 'block';
    }
}

function addToHistory(fromValue, fromUnit, toValue1, toUnit1, toValue2, toUnit2) {
    const timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const historyItem = {
        from: `${fromValue} ${fromUnit}`,
        to1: `${toValue1.toFixed(2)} ${toUnit1}`,
        to2: `${toValue2.toFixed(2)} ${toUnit2}`,
        time: timestamp
    };
    
    conversionHistory.unshift(historyItem);
    if (conversionHistory.length > 10) {
        conversionHistory = conversionHistory.slice(0, 10);
    }
    
    localStorage.setItem('tempConversionHistory', JSON.stringify(conversionHistory));
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    
    conversionHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div>
                <strong>${item.from}</strong> → ${item.to1} & ${item.to2}
            </div>
            <div class="history-time">${item.time}</div>
        `;
        historyList.appendChild(historyItem);
    });
}

function clearHistory() {
    conversionHistory = [];
    localStorage.removeItem('tempConversionHistory');
    updateHistoryDisplay();
    document.getElementById('historyContainer').style.display = 'none';
}

// Allow Enter key to convert
document.getElementById('temperature').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        convertTemperature();
    }
});

// Clear error on input
document.getElementById('temperature').addEventListener('input', function() {
    document.getElementById('error').classList.remove('show');
    this.style.borderColor = '#e0e0e0';
});

// Auto-convert on unit change
document.querySelectorAll('input[name="unit"]').forEach(radio => {
    radio.addEventListener('change', function() {
        if (document.getElementById('temperature').value.trim() !== '') {
            convertTemperature();
        }
    });
});

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    updateHistoryDisplay();
    if (conversionHistory.length > 0) {
        document.getElementById('historyContainer').style.display = 'block';
    }
    
    // Initial conversion
    convertTemperature();
});