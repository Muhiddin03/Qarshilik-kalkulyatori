
        // Ranglar ma'lumoti
        const colors = [
            // Raqamli ranglar
            { id: "black", name: "Qora", value: 0, color: "#000000", multiplier: 1 },
            { id: "brown", name: "Jigarrang", value: 1, color: "#964B00", multiplier: 10, tolerance: 1, tempCoeff: 100 },
            { id: "red", name: "Qizil", value: 2, color: "#FF0000", multiplier: 100, tolerance: 2, tempCoeff: 50 },
            { id: "orange", name: "To'q Sariq", value: 3, color: "#FFA500", multiplier: 1000, tempCoeff: 15 },
            { id: "yellow", name: "Sariq", value: 4, color: "#FFFF00", multiplier: 10000, tempCoeff: 25 },
            { id: "green", name: "Yashil", value: 5, color: "#008000", multiplier: 100000, tolerance: 0.5 },
            { id: "blue", name: "Ko'k", value: 6, color: "#0000FF", multiplier: 1000000, tolerance: 0.25, tempCoeff: 10 },
            { id: "violet", name: "Binafsha", value: 7, color: "#800080", multiplier: 10000000, tolerance: 0.1, tempCoeff: 5 },
            { id: "gray", name: "Kulrang", value: 8, color: "#808080", multiplier: 100000000, tolerance: 0.05 },
            { id: "white", name: "Oq", value: 9, color: "#FFFFFF", multiplier: 1000000000, tempCoeff: 1 },
            
            // Maxsus ranglar
            { id: "gold", name: "Oltin", value: null, color: "#FFD700", multiplier: 0.1, tolerance: 5 },
            { id: "silver", name: "Kumush", value: null, color: "#C0C0C0", multiplier: 0.01, tolerance: 10 }
        ];

        // Dastur holati
        const state = {
            type: 4,
            selected: {
                band1: colors[1],  // Jigarrang
                band2: colors[0],  // Qora
                band3: colors[2],  // Qizil
                band4: colors[10], // Oltin
                band5: colors[10], // Oltin
                band6: colors[1]   // Jigarrang
            }
        };

        // DOM elementlari
        const elements = {
            band1: document.getElementById('band1'),
            band2: document.getElementById('band2'),
            band3: document.getElementById('band3'),
            band4: document.getElementById('band4'),
            band5: document.getElementById('band5'),
            band6: document.getElementById('band6'),
            mainResult: document.getElementById('mainResult'),
            tolerance: document.getElementById('tolerance'),
            range: document.getElementById('range'),
            min: document.getElementById('min'),
            max: document.getElementById('max'),
            multiplier: document.getElementById('multiplier'),
            temp: document.getElementById('temp'),
            bandsSection: document.getElementById('bandsSection'),
            colorsList: document.getElementById('colorsList')
        };

        // Dasturni ishga tushirish
        document.addEventListener('DOMContentLoaded', function() {
            init();
        });

        function init() {
            createBandSections();
            createColorsList();
            setupEventListeners();
            updateVisuals();
            calculate();
        }

        // Event listenerlarni sozlash
        function setupEventListeners() {
            // Qarshilik turini tanlash
            document.querySelectorAll('.type-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const type = parseInt(this.getAttribute('data-type'));
                    changeType(type);
                });
            });
        }

        // Qarshilik turini o'zgartirish
        function changeType(type) {
            state.type = type;
            
            // Tugmalarni yangilash
            document.querySelectorAll('.type-btn').forEach(btn => {
                if (parseInt(btn.getAttribute('data-type')) === type) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            
            // UI ni yangilash
            createBandSections();
            updateVisuals();
            calculate();
        }

        // Band seksiyalarini yaratish
        function createBandSections() {
            elements.bandsSection.innerHTML = '';
            
            const bandConfig = {
                1: { name: "1-band", desc: "1-raqam" },
                2: { name: "2-band", desc: "2-raqam" },
                3: { 
                    name: "3-band", 
                    desc: state.type <= 4 ? "Ko'paytirish" : "3-raqam" 
                },
                4: { 
                    name: "4-band", 
                    desc: state.type === 4 ? "Aniqlik" : "Ko'paytirish" 
                },
                5: { name: "5-band", desc: "Aniqlik" },
                6: { name: "6-band", desc: "Harorat" }
            };
            
            // Faqat kerakli bandlarni ko'rsatish
            for (let band = 1; band <= state.type; band++) {
                const control = document.createElement('div');
                control.className = 'band-control';
                
                const header = document.createElement('div');
                header.className = 'band-header';
                header.innerHTML = `
                    <div class="band-name">${bandConfig[band].name}</div>
                    <div class="band-desc">${bandConfig[band].desc}</div>
                `;
                
                const grid = document.createElement('div');
                grid.className = 'colors-grid';
                grid.id = `grid${band}`;
                
                // Band uchun tegishli ranglarni olish
                let availableColors = getColorsForBand(band);
                
                // Rang tugmalarini yaratish
                availableColors.forEach(color => {
                    const btn = document.createElement('button');
                    btn.className = 'color-btn';
                    if (state.selected[`band${band}`].id === color.id) {
                        btn.classList.add('selected');
                    }
                    btn.style.backgroundColor = color.color;
                    btn.setAttribute('data-band', band);
                    btn.setAttribute('data-color', color.id);
                    
                    // Click event
                    btn.addEventListener('click', function() {
                        selectColor(band, color.id);
                    });
                    
                    grid.appendChild(btn);
                });
                
                control.appendChild(header);
                control.appendChild(grid);
                elements.bandsSection.appendChild(control);
            }
        }

        // Band uchun tegishli ranglarni olish
        function getColorsForBand(band) {
            if (band <= 2) {
                return colors.filter(c => c.value !== null);
            } 
            else if (band === 3) {
                if (state.type <= 4) {
                    return colors;
                } else {
                    return colors.filter(c => c.value !== null);
                }
            }
            else if (band === 4) {
                if (state.type === 4) {
                    return colors.filter(c => c.tolerance !== undefined);
                } else {
                    return colors;
                }
            }
            else if (band === 5) {
                return colors.filter(c => c.tolerance !== undefined);
            }
            else if (band === 6) {
                return colors.filter(c => c.tempCoeff !== undefined && c.value !== null);
            }
            return [];
        }

        // Ranglarni tanlash
        function selectColor(band, colorId) {
            const color = colors.find(c => c.id === colorId);
            if (!color) return;
            
            state.selected[`band${band}`] = color;
            
            // Tanlangan rangni belgilash
            document.querySelectorAll(`#grid${band} .color-btn`).forEach(btn => {
                btn.classList.remove('selected');
            });
            event.target.classList.add('selected');
            
            // Vizuallarni yangilash
            updateVisuals();
            
            // Hisoblash
            calculate();
            
            // Animatsiya
            elements[`band${band}`].classList.add('pulse');
            setTimeout(() => {
                elements[`band${band}`].classList.remove('pulse');
            }, 200);
        }

        // Ranglar ro'yxatini yaratish
        function createColorsList() {
            elements.colorsList.innerHTML = '';
            
            // Faqat asosiy ranglarni ko'rsatish
            const mainColors = colors.slice(0, 10); // Raqamli ranglar
            const specialColors = colors.slice(10); // Maxsus ranglar
            
            // Raqamli ranglar
            mainColors.forEach(color => {
                const item = document.createElement('div');
                item.className = 'color-item';
                
                const sample = document.createElement('div');
                sample.className = 'color-sample';
                sample.style.backgroundColor = color.color;
                
                const details = document.createElement('div');
                details.className = 'color-details';
                
                const name = document.createElement('div');
                name.className = 'color-name';
                name.textContent = `${color.name}`;
                
                const value = document.createElement('div');
                value.className = 'color-value';
                value.textContent = `R:${color.value} K:${color.multiplier}`;
                
                details.appendChild(name);
                details.appendChild(value);
                item.appendChild(sample);
                item.appendChild(details);
                elements.colorsList.appendChild(item);
            });
            
            // Maxsus ranglar
            specialColors.forEach(color => {
                const item = document.createElement('div');
                item.className = 'color-item';
                
                const sample = document.createElement('div');
                sample.className = 'color-sample';
                sample.style.backgroundColor = color.color;
                
                const details = document.createElement('div');
                details.className = 'color-details';
                
                const name = document.createElement('div');
                name.className = 'color-name';
                name.textContent = `${color.name}`;
                
                const value = document.createElement('div');
                value.className = 'color-value';
                value.textContent = `A:±${color.tolerance}% K:${color.multiplier}`;
                
                details.appendChild(name);
                details.appendChild(value);
                item.appendChild(sample);
                item.appendChild(details);
                elements.colorsList.appendChild(item);
            });
        }

        // Vizuallarni yangilash
        function updateVisuals() {
            // Bandlarni ko'rsatish/yashirish
            for (let i = 1; i <= 6; i++) {
                elements[`band${i}`].style.display = i <= state.type ? 'block' : 'none';
            }
            
            // Ranglarni o'rnatish
            for (let i = 1; i <= state.type; i++) {
                const band = elements[`band${i}`];
                const color = state.selected[`band${i}`];
                if (band && color) {
                    band.style.backgroundColor = color.color;
                }
            }
        }

        // Qarshilikni hisoblash
        function calculate() {
            let resistance = 0;
            let tolerance = 20;
            let multiplier = 100;
            let tempCoeff = 100;
            
            if (state.type === 3) {
                const d1 = state.selected.band1.value;
                const d2 = state.selected.band2.value;
                multiplier = state.selected.band3.multiplier || 1;
                resistance = (d1 * 10 + d2) * multiplier;
                tolerance = 20;
            } 
            else if (state.type === 4) {
                const d1 = state.selected.band1.value;
                const d2 = state.selected.band2.value;
                multiplier = state.selected.band3.multiplier || 1;
                tolerance = state.selected.band4.tolerance || 20;
                resistance = (d1 * 10 + d2) * multiplier;
            }
            else if (state.type === 5) {
                const d1 = state.selected.band1.value;
                const d2 = state.selected.band2.value;
                const d3 = state.selected.band3.value;
                multiplier = state.selected.band4.multiplier || 1;
                tolerance = state.selected.band5.tolerance || 20;
                resistance = (d1 * 100 + d2 * 10 + d3) * multiplier;
            }
            else if (state.type === 6) {
                const d1 = state.selected.band1.value;
                const d2 = state.selected.band2.value;
                const d3 = state.selected.band3.value;
                multiplier = state.selected.band4.multiplier || 1;
                tolerance = state.selected.band5.tolerance || 20;
                tempCoeff = state.selected.band6.tempCoeff || 100;
                resistance = (d1 * 100 + d2 * 10 + d3) * multiplier;
            }
            
            // Natijalarni ko'rsatish
            displayResults(resistance, tolerance, multiplier, tempCoeff);
        }

        // Natijalarni ko'rsatish
        function displayResults(resistance, tolerance, multiplier, tempCoeff) {
            // Formatlash
            let formatted = '';
            let unit = 'Ω';
            
            if (resistance >= 1000000) {
                formatted = (resistance / 1000000).toFixed(2);
                unit = 'MΩ';
            } else if (resistance >= 1000) {
                formatted = (resistance / 1000).toFixed(2);
                unit = 'kΩ';
            } else {
                formatted = resistance.toFixed(2);
                unit = 'Ω';
            }
            
            // Diapazon
            const min = resistance * (1 - tolerance/100);
            const max = resistance * (1 + tolerance/100);
            
            let minFormatted = '';
            let maxFormatted = '';
            let rangeUnit = 'Ω';
            
            if (min >= 1000) {
                minFormatted = (min/1000).toFixed(0);
                maxFormatted = (max/1000).toFixed(0);
                rangeUnit = 'kΩ';
            } else {
                minFormatted = min.toFixed(0);
                maxFormatted = max.toFixed(0);
                rangeUnit = 'Ω';
            }
            
            // Ko'paytirishni formatlash
            let multText = '';
            if (multiplier >= 1000000) {
                multText = `x${multiplier/1000000}M`;
            } else if (multiplier >= 1000) {
                multText = `x${multiplier/1000}k`;
            } else if (multiplier < 1) {
                multText = `x${multiplier}`;
            } else {
                multText = `x${multiplier}`;
            }
            
            // DOM ni yangilash
            elements.mainResult.textContent = `${formatted} ${unit}`;
            elements.tolerance.textContent = `±${tolerance}%`;
            elements.range.textContent = `${minFormatted}-${maxFormatted} ${rangeUnit}`;
            elements.min.textContent = `${minFormatted} ${rangeUnit}`;
            elements.max.textContent = `${maxFormatted} ${rangeUnit}`;
            elements.multiplier.textContent = multText;
            elements.temp.textContent = tempCoeff;
        }
    