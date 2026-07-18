let balance = 1000;
let bet = 100;
let history = [];
let spinning = false;
let currentGame = null;
let spacePressed = false;
let spacePressTime = 0;
let diceChargingInterval = null;
let timingBonus = 1;
let dicePower = 0;
let diceCharging = false;
let higherLowerHistory = [];
let rouletteHistory = [];
let blackjackCount = 0;
let cardsPlayed = [];
let coinFlipBonusWindow = false;
let coinFlipBonusTime = 0;
const games = ['SLOTS', 'COIN FLIP', 'HIGHER/LOWER', 'DICE', 'ROULETTE', 'BLACKJACK', 'CRAPS'];
let gameIndex = 0;

const gameSelector = document.getElementById('game-selector');
const gameArea = document.getElementById('game-area');

function clearGameArea() {
    gameArea.innerHTML = '';
}


const symbols = ['7', '|', 'X', 'O', '#', '@'];

const balanceDisplay = document.getElementById('balance-display');
const resultDisplay = document.getElementById('result-display');
const historyDisplay = document.getElementById('history-display');

function updateDisplay() {
    balanceDisplay.textContent = `Balance: $${balance}`;
    gameSelector.textContent = currentGame ? `Game: ${currentGame}` : `Press SPACE to select: ${games[gameIndex]}`;
}
function addToHistory(result) {
    history.unshift(result);
    if (history.length > 8) {
        history.pop();
    }
    historyDisplay.innerHTML = history.map(h => `<div>${h}</div>`).join('');
}

function spinWheel(wheel, duration) {
    return new Promise(resolve => {
        const spins = 20;
        let count = 0;
        const interval = setInterval(() => {
            wheel.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            count++;
            if (count >= spins) {
                clearInterval(interval);
                resolve(wheel.textContent);
            }
        }, duration / spins);
    });
}
// COIN FLIP
function playCoinFlip() {
    if (balance < bet) {
        resultDisplay.textContent = 'Game Over - No balance left';
        return;
    }

    balance -= bet;
    updateDisplay();
    resultDisplay.textContent = 'Flipping...';

    clearGameArea();
    const coinDiv = document.createElement('div');
    coinDiv.id = 'coin-display';
    coinDiv.textContent = '?';
    gameArea.appendChild(coinDiv);

    setTimeout(() => {
        const isHeads = Math.random() < 0.5;
        coinDiv.textContent = isHeads ? 'H' : 'T';
        
        let result = '';
        let winAmount = 0;
        
        if (isHeads) {
            winAmount = bet * 2;
            result = `HEADS: +$${winAmount}`;
        } else {
            result = `LOSS: -$${bet}`;
        }

        resultDisplay.textContent = result;
        addToHistory(result);
        updateDisplay();
        
        // Bonus window
        coinFlipBonusWindow = true;
        coinFlipBonusTime = Date.now();
        resultDisplay.textContent = result + ' - Tap NOW for 2x bonus!';
        
        setTimeout(() => {
            coinFlipBonusWindow = false;
            if (resultDisplay.textContent.includes('bonus')) {
                resultDisplay.textContent = result;
            }
        }, 300);
    }, 500);
}

// HIGHER/LOWER
let higherLowerNumber = null;

function playHigherLower(betHigher) {
    if (balance < bet) {
        resultDisplay.textContent = 'Game Over - No balance left';
        return;
    }

    if (!higherLowerNumber) {
        higherLowerNumber = Math.floor(Math.random() * 100) + 1;
        higherLowerHistory = [higherLowerNumber];
        clearGameArea();
        const hlDiv = document.createElement('div');
        hlDiv.id = 'higher-lower-display';
        hlDiv.textContent = higherLowerNumber;
        gameArea.appendChild(hlDiv);
        
        const historyDiv = document.createElement('div');
        historyDiv.id = 'history-info';
        historyDiv.textContent = `History: [${higherLowerHistory.join(', ')}]`;
        gameArea.appendChild(historyDiv);
        
        resultDisplay.textContent = 'Tap SPACE = Higher, Hold 1s = Lower';
        return;
    }

    balance -= bet;
    updateDisplay();
    const previousNumber = higherLowerNumber;
    higherLowerNumber = Math.floor(Math.random() * 100) + 1;
    higherLowerHistory.unshift(higherLowerNumber);
    if (higherLowerHistory.length > 5) higherLowerHistory.pop();

    let result = '';
    const won = (betHigher && higherLowerNumber > previousNumber) || (!betHigher && higherLowerNumber < previousNumber);

    if (won) {
        const winAmount = bet * 2;
        balance += winAmount;
        result = `WIN: +$${winAmount}`;
    } else {
        result = `LOSS: -$${bet}`;
    }

    const hlDiv = document.getElementById('higher-lower-display');
    hlDiv.textContent = higherLowerNumber;
    
    const historyDiv = document.getElementById('history-info');
    if (historyDiv) historyDiv.textContent = `History: [${higherLowerHistory.join(', ')}]`;

    resultDisplay.textContent = result;
    addToHistory(result);
    updateDisplay();
}

// ROULETTE
let rouletteBetType = 'red';

function playRoulette(betType) {
    if (balance < bet) {
        resultDisplay.textContent = 'Game Over - No balance left';
        return;
    }

    balance -= bet;
    updateDisplay();
    resultDisplay.textContent = 'Spinning...';

    clearGameArea();
    const rouletteDiv = document.createElement('div');
    rouletteDiv.id = 'roulette-display';
    rouletteDiv.textContent = '?';
    gameArea.appendChild(rouletteDiv);
    
    // Show hot/cold numbers
    const historyDiv = document.createElement('div');
    historyDiv.id = 'history-info';
    if (rouletteHistory.length > 0) {
        const frequency = {};
        rouletteHistory.forEach(n => frequency[n] = (frequency[n] || 0) + 1);
        const hot = Object.entries(frequency).sort((a,b) => b[1] - a[1]).slice(0, 2);
        const cold = Object.keys(frequency).filter(n => frequency[n] === 1).slice(0, 3);
        historyDiv.textContent = `Hot: ${hot.map(h => h[0]).join(', ')} | Cold: ${cold.join(', ')}`;
    }
    gameArea.appendChild(historyDiv);

    setTimeout(() => {
        const number = Math.floor(Math.random() * 37);
        const isRed = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(number);
        const isGreen = number === 0;
        rouletteDiv.textContent = number;
        
        rouletteHistory.unshift(number);
        if (rouletteHistory.length > 10) rouletteHistory.pop();

        let winAmount = 0;
        let result = '';

        if (isGreen && betType === 'green') {
            winAmount = bet * 35;
            result = `GREEN 0: +$${winAmount}`;
        } else if ((isRed && betType === 'red') || (!isRed && !isGreen && betType === 'black')) {
            winAmount = bet * 2;
            result = `${isRed ? 'RED' : 'BLACK'}: +$${winAmount}`;
        } else {
            result = `LOSS: -$${bet}`;
        }

        if (winAmount > 0) {
            balance += winAmount;
        }

        resultDisplay.textContent = result;
        addToHistory(result);
        updateDisplay();
    }, 1000);
}

// BLACKJACK
let blackjackHand = [];
let dealerHand = [];
let blackjackStanding = false;

function playBlackjack(hit) {
    if (balance < bet) {
        resultDisplay.textContent = 'Game Over - No balance left';
        return;
    }

    if (blackjackHand.length === 0) {
        balance -= bet;
        updateDisplay();
        blackjackHand = [Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 10) + 1];
        dealerHand = [Math.floor(Math.random() * 10) + 1, Math.floor(Math.random() * 10) + 1];
        blackjackStanding = false;
        
        // Card counting
        cardsPlayed = [...blackjackHand, ...dealerHand];
        blackjackCount = cardsPlayed.reduce((acc, card) => card >= 7 ? acc + 1 : acc - 1, 0);
        
        resultDisplay.textContent = 'Tap SPACE = Hit, Hold 1s = Stand';
    } else if (hit && !blackjackStanding) {
        const newCard = Math.floor(Math.random() * 10) + 1;
        blackjackHand.push(newCard);
        cardsPlayed.push(newCard);
        blackjackCount += newCard >= 7 ? 1 : -1;
        resultDisplay.textContent = 'Tap SPACE = Hit, Hold 1s = Stand';
    } else {
        while (getHandValue(dealerHand) < 17) {
            const newCard = Math.floor(Math.random() * 10) + 1;
            dealerHand.push(newCard);
            cardsPlayed.push(newCard);
            blackjackCount += newCard >= 7 ? 1 : -1;
        }
        resolveBlackjack();
        return;
    }

    const playerValue = getHandValue(blackjackHand);
    if (playerValue > 21) {
        resultDisplay.textContent = `BUST: -$${bet}`;
        addToHistory(`BUST: -$${bet}`);
        blackjackHand = [];
        dealerHand = [];
        cardsPlayed = [];
        blackjackCount = 0;
        updateDisplay();
        return;
    }

    renderBlackjack();
    updateDisplay();
}

function getHandValue(hand) {
    return hand.reduce((a, b) => a + b, 0);
}

function resolveBlackjack() {
    const playerValue = getHandValue(blackjackHand);
    const dealerValue = getHandValue(dealerHand);

    clearGameArea();
    const cardDiv = document.createElement('div');
    cardDiv.id = 'card-display';
    cardDiv.innerHTML = `
        <div>YOU: ${blackjackHand.join(' ')} = ${playerValue}</div>
        <div>DEALER: ${dealerHand.join(' ')} = ${dealerValue}</div>
    `;
    gameArea.appendChild(cardDiv);

    let result = '';
    if (dealerValue > 21) {
        const winAmount = bet * 2;
        balance += winAmount;
        result = `DEALER BUST: +$${winAmount}`;
    } else if (playerValue > dealerValue) {
        const winAmount = bet * 2;
        balance += winAmount;
        result = `WIN: +$${winAmount}`;
    } else if (playerValue === dealerValue) {
        balance += bet;
        result = `PUSH: +$0`;
    } else {
        result = `LOSS: -$bet`;
    }

    resultDisplay.textContent = result;
    addToHistory(result);
    blackjackHand = [];
    dealerHand = [];
    cardsPlayed = [];
    blackjackCount = 0;
    updateDisplay();
}

// CRAPS
let crapsPoint = null;
let crapsPhase = 'come-out';

let selectorTimeout = null;
let blackjackWaitTimer = null;
let higherLowerWaitTimer = null;
let selectorMode = false;

function resetGameState() {
    blackjackHand = [];
    dealerHand = [];
    blackjackStanding = false;
    crapsPoint = null;
    crapsPhase = 'come-out';
    higherLowerNumber = null;
    higherLowerHistory = [];
    rouletteHistory = [];
    blackjackCount = 0;
    cardsPlayed = [];
    dicePower = 0;
    diceCharging = false;
    if (blackjackWaitTimer) clearTimeout(blackjackWaitTimer);
    if (higherLowerWaitTimer) clearTimeout(higherLowerWaitTimer);
    if (diceChargingInterval) clearInterval(diceChargingInterval);
    blackjackWaitTimer = null;
    higherLowerWaitTimer = null;
    diceChargingInterval = null;
}
// ASCII art dice faces
function getDiceFace(value) {
    const faces = {
        1: '┌─────┐\n│     │\n│  ●  │\n│     │\n└─────┘',
        2: '┌─────┐\n│ ●   │\n│     │\n│   ● │\n└─────┘',
        3: '┌─────┐\n│ ●   │\n│  ●  │\n│   ● │\n└─────┘',
        4: '┌─────┐\n│ ● ● │\n│     │\n│ ● ● │\n└─────┘',
        5: '┌─────┐\n│ ● ● │\n│  ●  │\n│ ● ● │\n└─────┘',
        6: '┌─────┐\n│ ● ● │\n│ ● ● │\n│ ● ● │\n└─────┘'
    };
    return faces[value];
}

// Update playDice function to use ASCII dice
function playDice(power = 50) {
    if (balance < bet) {
        resultDisplay.textContent = 'Game Over - No balance left';
        return;
    }

    balance -= bet;
    updateDisplay();
    resultDisplay.textContent = 'Rolling...';

    clearGameArea();
    
    const powerMeter = document.createElement('div');
    powerMeter.id = 'power-meter';
    powerMeter.innerHTML = '<div id="power-fill"></div>';
    gameArea.appendChild(powerMeter);
    
    const diceDiv = document.createElement('div');
    diceDiv.id = 'dice-display';
    diceDiv.textContent = getDiceFace(1) + '\n' + getDiceFace(1);
    gameArea.appendChild(diceDiv);

    setTimeout(() => {
        // Power affects roll - higher power = higher numbers
        const powerBonus = Math.floor(power / 20);
        const die1 = Math.min(6, Math.floor(Math.random() * 6) + 1 + powerBonus);
        const die2 = Math.min(6, Math.floor(Math.random() * 6) + 1 + powerBonus);
        const sum = die1 + die2;
        diceDiv.textContent = getDiceFace(die1) + '\n' + getDiceFace(die2);

        let winAmount = 0;
        let result = '';

        if (die1 === 1 && die2 === 1) {
            winAmount = bet * 10;
            result = `SNAKE EYES: +$${winAmount}`;
        } else if (die1 === die2) {
            winAmount = bet * 3;
            result = `DOUBLES: +$${winAmount}`;
        } else if (sum === 7 || sum === 11) {
            winAmount = bet * 2;
            result = `${sum}: +$${winAmount}`;
        } else {
            result = `LOSS: -$${bet}`;
        }

        if (winAmount > 0) {
            balance += winAmount;
        }

        resultDisplay.textContent = result;
        addToHistory(result);
        updateDisplay();
    }, 800);
}

// Update playCraps to include progress bar
function playCraps() {
    if (balance < bet) {
        resultDisplay.textContent = 'Game Over - No balance left';
        return;
    }

    balance -= bet;
    updateDisplay();
    resultDisplay.textContent = 'Rolling...';

    clearGameArea();
    const diceDiv = document.createElement('div');
    diceDiv.id = 'dice-display';
    diceDiv.textContent = getDiceFace(1) + '\n' + getDiceFace(1);
    gameArea.appendChild(diceDiv);

    if (crapsPhase === 'point') {
        const progressBar = document.createElement('div');
        progressBar.id = 'progress-bar';
        progressBar.innerHTML = '<div id="progress-fill"></div>';
        gameArea.appendChild(progressBar);
        const progressFill = document.getElementById('progress-fill');
        const progress = ((crapsPoint - 2) / 11) * 100;
        progressFill.style.width = `${progress}%`;
    }

    setTimeout(() => {
        const die1 = Math.floor(Math.random() * 6) + 1;
        const die2 = Math.floor(Math.random() * 6) + 1;
        const sum = die1 + die2;
        diceDiv.textContent = getDiceFace(die1) + '\n' + getDiceFace(die2);

        let result = '';
        let winAmount = 0;

        if (crapsPhase === 'come-out') {
            if (sum === 7 || sum === 11) {
                winAmount = bet * 2;
                result = `NATURAL ${sum}: +$${winAmount}`;
            } else if (sum === 2 || sum === 3 || sum === 12) {
                result = `CRAPS ${sum}: -$bet`;
            } else {
                crapsPoint = sum;
                crapsPhase = 'point';
                result = `POINT IS ${sum} - Roll again`;
                balance += bet;
            }
        } else {
            if (sum === crapsPoint) {
                winAmount = bet * 2;
                result = `HIT POINT ${sum}: +$${winAmount}`;
                crapsPoint = null;
                crapsPhase = 'come-out';
            } else if (sum === 7) {
                result = `SEVEN OUT: -$bet`;
                crapsPoint = null;
                crapsPhase = 'come-out';
            } else {
                result = `Rolled ${sum} - Point is ${crapsPoint}`;
                balance += bet;
            }
        }

        if (winAmount > 0) {
            balance += winAmount;
        }

        resultDisplay.textContent = result;
        addToHistory(result);
        updateDisplay();
    }, 800);
}

async function playSlots() {
    if (spinning) return;
    if (balance < bet) {
        resultDisplay.textContent = 'Game Over - No balance left';
        return;
    }

    spinning = true;
    balance -= bet;
    updateDisplay();
    resultDisplay.textContent = 'Spinning... Tap for timing bonus!';
    timingBonus = 1;

    clearGameArea();
    const wheelsDiv = document.createElement('div');
    wheelsDiv.id = 'wheels';
    wheelsDiv.innerHTML = '<div class="wheel-container"><div class="wheel" id="wheel1">7</div><div id="timing-indicator"></div></div><div class="wheel" id="wheel2">7</div><div class="wheel" id="wheel3">7</div>';
    gameArea.appendChild(wheelsDiv);

    const wheels = [
        document.getElementById('wheel1'),
        document.getElementById('wheel2'),
        document.getElementById('wheel3')
    ];
    
    const timingIndicator = document.getElementById('timing-indicator');
    let indicatorPos = 0;
    let indicatorDirection = 1;

    const indicatorInterval = setInterval(() => {
        indicatorPos += indicatorDirection * 5;
        if (indicatorPos >= 90 || indicatorPos <= 0) indicatorDirection *= -1;
        timingIndicator.style.left = indicatorPos + '%';
    }, 50);

    wheels.forEach(wheel => wheel.classList.add('spinning'));

    const results = await Promise.all([
        spinWheel(wheels[0], 1000),
        spinWheel(wheels[1], 1500),
        spinWheel(wheels[2], 2000)
    ]);

    clearInterval(indicatorInterval);
    wheels.forEach((wheel, index) => {
        wheel.classList.remove('spinning');
        setTimeout(() => wheel.classList.add('stopping'), index * 100);
        setTimeout(() => wheel.classList.remove('stopping'), index * 100 + 300);
    });

    let winAmount = 0;
    let result = '';

    if (results[0] === '7' && results[1] === '7' && results[2] === '7') {
        winAmount = bet * 50 * timingBonus;
        result = `JACKPOT 777: +$${winAmount} (${timingBonus}x bonus)`;
    } else if (results[0] === results[1] && results[1] === results[2]) {
        winAmount = bet * 10 * timingBonus;
        result = `TRIPLE ${results[0]}: +$${winAmount} (${timingBonus}x bonus)`;
    } else if (results[0] === results[1] || results[1] === results[2] || results[0] === results[2]) {
        winAmount = bet * 2 * timingBonus;
        result = `DOUBLE: +$${winAmount} (${timingBonus}x bonus)`;
    } else {
        result = `LOSS: -$${bet}`;
    }

    if (winAmount > 0) {
        balance += winAmount;
    }

    setTimeout(() => {
        resultDisplay.textContent = result;
        addToHistory(result);
        updateDisplay();
        spinning = false;
    }, 500);
}

// Update renderBlackjack for card flip animation
function renderBlackjack() {
    clearGameArea();
    const cardDiv = document.createElement('div');
    cardDiv.id = 'card-display';
    
    const highCards = cardsPlayed.filter(c => c >= 7).length;
    const lowCards = cardsPlayed.filter(c => c < 7).length;
    
    cardDiv.innerHTML = `
        <div class="card">
            <div class="card-face card-front">YOU: ${blackjackHand.join(' ')} = ${getHandValue(blackjackHand)}</div>
        </div>
        <div class="card">
            <div class="card-face card-front">DEALER: ${dealerHand[0]} ?</div>
        </div>
        <div id="history-info">Count: ${blackjackCount > 0 ? '+' : ''}${blackjackCount} | High: ${highCards} Low: ${lowCards}</div>
    `;
    gameArea.appendChild(cardDiv);
    
    setTimeout(() => {
        cardDiv.querySelectorAll('.card').forEach(card => card.classList.add('flipped'));
    }, 50);
}
function handleSpacePress() {
    if (selectorMode) {
        gameIndex = (gameIndex + 1) % games.length;
        updateDisplay();
        return;
    }
    
    // Coin flip bonus
    if (currentGame === 'COIN FLIP' && coinFlipBonusWindow) {
        const bonusTime = Date.now() - coinFlipBonusTime;
        if (bonusTime < 300) {
            const lastResult = history[0];
            if (lastResult && lastResult.includes('HEADS')) {
                const currentWin = parseInt(lastResult.match(/\$\d+/)[0].replace('$', ''));
                balance += currentWin;
                resultDisplay.textContent = `BONUS! +$${currentWin}`;
                addToHistory(`BONUS: +$${currentWin}`);
                updateDisplay();
            }
        }
        coinFlipBonusWindow = false;
        return;
    }
    
    if (!currentGame) {
        selectorMode = true;
        gameIndex = 0;
        updateDisplay();
        resultDisplay.textContent = 'Tap SPACE to cycle, Hold 500ms to select';
    } else {
        switch (currentGame) {
            case 'SLOTS': playSlots(); break;
            case 'COIN FLIP': playCoinFlip(); break;
            case 'HIGHER/LOWER': 
                clearTimeout(higherLowerWaitTimer);
                higherLowerWaitTimer = null;
                playHigherLower(true);
                break;
            case 'DICE': playDice(); break;
            case 'ROULETTE': 
                playRoulette(rouletteBetType);
                rouletteBetType = rouletteBetType === 'red' ? 'black' : (rouletteBetType === 'black' ? 'green' : 'red');
                break;
            case 'BLACKJACK': 
                clearTimeout(blackjackWaitTimer);
                blackjackWaitTimer = null;
                playBlackjack(true);
                break;
            case 'CRAPS': playCraps(); break;
        }
    }
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (!spacePressed) {
            spacePressed = true;
            spacePressTime = Date.now();
            
            // Slots timing bonus
            if (currentGame === 'SLOTS' && spinning) {
                const indicator = document.getElementById('timing-indicator');
                if (indicator) {
                    const pos = parseFloat(indicator.style.left);
                    if (pos >= 40 && pos <= 60) {
                        timingBonus = 3;
                    } else if (pos >= 30 && pos <= 70) {
                        timingBonus = 2;
                    }
                }
            }
            
            // Dice power charging
            if (currentGame === 'DICE' && !diceCharging) {
                diceCharging = true;
                dicePower = 0;
                const powerInterval = setInterval(() => {
                    if (dicePower < 100) {
                        dicePower += 2;
                        const powerFill = document.getElementById('power-fill');
                        if (powerFill) powerFill.style.width = dicePower + '%';
                    } else {
                        clearInterval(powerInterval);
                    }
                }, 50);
                diceChargingInterval = powerInterval;
            }
            
            if (currentGame === 'BLACKJACK' && blackjackHand.length > 0 && !blackjackStanding) {
                blackjackWaitTimer = setTimeout(() => {
                    blackjackStanding = true;
                    playBlackjack(false);
                }, 1000);
            }
            
            if (currentGame === 'HIGHER/LOWER' && higherLowerNumber) {
                higherLowerWaitTimer = setTimeout(() => {
                    playHigherLower(false);
                }, 1000);
            }
        }
    } else {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        spacePressed = false;
        const pressDuration = Date.now() - spacePressTime;
        
        // Release dice power
        if (currentGame === 'DICE' && diceCharging) {
            diceCharging = false;
            if (diceChargingInterval) clearInterval(diceChargingInterval);
            playDice(dicePower);
            dicePower = 0;
            return;
        }
        
        if (pressDuration < 500) {
            handleSpacePress();
        } else {
            if (selectorMode) {
                selectorMode = false;
                resetGameState();
                currentGame = games[gameIndex];
                clearGameArea();
                resultDisplay.textContent = `Press SPACE to play ${currentGame}`;
                updateDisplay();
            } else {
                resetGameState();
                currentGame = null;
                gameIndex = 0;
                clearGameArea();
                resultDisplay.textContent = '';
                updateDisplay();
            }
        }
    }
});
document.addEventListener('click', (e) => {
    e.preventDefault();
});

document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

updateDisplay();