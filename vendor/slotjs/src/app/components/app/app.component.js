import { SYMBOLS_RANDOM } from '../../constants/symbols.constants';
import { SlotMachine } from '../slot-machine/slot-machine.component';
import { Modal } from '../modal/modal.component';
import { PayTable } from '../pay-table/pay-table.component';
import { SMSoundService } from '../../services/slot-machine/sound/slot-machine-sound.service';
import { SMVibrationService } from '../../services/slot-machine/vibration/slot-machine-vibration.service';

import './app.style.scss';
import '../header/header.styles.scss';
import '../modal/modal.styles.scss';
import '../pay-table/pay-table.styles.scss';
import '../instructions/instructions.styles.scss';

// Bets a player can choose from, in Strubles. The stake is taken when the reels start.
const STAKE_OPTIONS = [1, 5, 10, 25, 50, 100, 250];
const STAKE_KEY = 'slots_stake_v1';
const SOUND_KEY = 'slots_sound_v1';
const AUTO_SPIN_MS = 1100;

const SERVICES = {
    sound: SMSoundService,
    vibration: SMVibrationService,
};

const handleOptionChange = (key, value) => {
    const service = SERVICES[key];

    if (service) service[value ? 'enable' : 'disable']();

    localStorage.setItem(key, value);
};

// One sound control: sound effects and the background music switch on and off together.
function initSound() {
    const music = document.querySelector('#slotsMusic');
    const button = document.querySelector('#toggleSound');

    if (!button) return;

    let on = localStorage.getItem(SOUND_KEY) !== 'off';

    if (music) music.volume = 0.3;

    const apply = () => {
        button.textContent = on ? '♪ ON' : '♪ OFF';
        button.setAttribute('aria-pressed', String(on));
        handleOptionChange('sound', on);
        if (music) {
            if (on) music.play().catch(() => {}); else music.pause();
        }
    };

    button.addEventListener('click', () => {
        on = !on;
        localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
        apply();
    });

    // Browsers only let audio start after a user gesture, so retry on the first click or key press.
    const start = () => { if (on && music) music.play().catch(() => {}); };

    document.addEventListener('click', start, { once: true });
    document.addEventListener('keydown', start, { once: true });
    apply();
}

export class App {

    // CSS classes:
    static C_FOCUS_ACTIVE = 'focus-active';

    // CSS selectors:
    static S_BALANCE = '#coins';
    static S_SPINS = '#spins';
    static S_BET_VALUE = '#betValue';
    static S_BET_MINUS = '#betMinus';
    static S_BET_PLUS = '#betPlus';
    static S_BET_STATUS = '#betStatus';
    static S_MAIN = '#main';
    static S_TOGGLE_AUTO = '#toggleAuto';
    static S_INSTRUCTIONS_MODAL = '#instructionsModal';
    static S_INSTRUCTIONS_MODAL_BUTTON = '#toggleInstructions';
    static S_PAY_TABLE_MODAL = '#payTableModal';
    static S_PAY_TABLE_MODAL_BUTTON = '#togglePayTable';
    static S_PLAY = '#playButton';

    // Elements:
    balanceElement = document.querySelector(App.S_BALANCE);
    spinsElement = document.querySelector(App.S_SPINS);
    mainElement = document.querySelector(App.S_MAIN);
    betValueElement = document.querySelector(App.S_BET_VALUE);
    betStatusElement = document.querySelector(App.S_BET_STATUS);

    // Components:
    slotMachine;
    payTable;
    instructionsModal;

    // State:
    spins = parseInt(localStorage.spins, 10) || 0;
    // The bet is any whole amount from 1 up to the balance. The saved amount is restored on load.
    betAmount = Math.max(1, parseInt(localStorage.getItem(STAKE_KEY), 10) || 10);
    stake = 0;
    round = null;
    statusTimeoutID = null;
    autoSpinTimerID = null;
    isFirstTime = localStorage.firstTime !== 'false';

    constructor() {
        // Bind event listeners:
        this.handleModalToggle = this.handleModalToggle.bind(this);
        this.handleUseCoin = this.handleUseCoin.bind(this);
        this.handleGetPrice = this.handleGetPrice.bind(this);
        this.refreshGameInfo = this.refreshGameInfo.bind(this);

        // Vibration is no longer a choice on the page, so it stays off.
        SERVICES.vibration.disable();

        // The balance is Strubles, the site-wide currency. Keep the display in step with it.
        window.addEventListener('strubles:change', this.refreshGameInfo);

        let focusActive = false;

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab' && !focusActive) {
                focusActive = true;
                document.body.classList.add(App.C_FOCUS_ACTIVE);
            } else if (e.key === 'Escape' && focusActive) {
                focusActive = false;
                document.body.classList.remove(App.C_FOCUS_ACTIVE);
            }
        });

        document.addEventListener('mousedown', () => {
            focusActive = false;
            document.body.classList.remove(App.C_FOCUS_ACTIVE);
        });

        // Init/render conditional parts of the UI such as vibration and first-time only features:
        this.initUI();

        /*
        // TODO: Move this to CheatMode component.

        const originalSpeed = slotMachine.speed;

        let confirmation;
        let yes;
        let no;

        const wait = () => {
            // eslint-disable-next-line no-console
            console.log('Ok... 👌');

            setTimeout(() => {
                // eslint-disable-next-line no-console
                console.log(confirmation);
            }, 5000 + Math.random() * 5000);
        };

        const cheat = () => {
            slotMachine.speed = originalSpeed / 100;
            confirmation = 'Ok, really... Last chance. Do yo want to go back to normal mode? 😠';
            yes = normal; // eslint-disable-line no-use-before-define
            no = wait;

            // eslint-disable-next-line no-console
            console.log('Ok, but remember time will go on as normal for you... ⏳');
            // eslint-disable-next-line max-len, no-console
            console.log('Do you want to go back before it\'s too late?
            You don\'t want to happen to you what happened to Captain America 🛡️, do you?');
        };

        const normal = () => {
            slotMachine.speed = originalSpeed;
            confirmation = 'I\'m sure you are gonna like it...? Wanna play in God mode? 😏 💰';
            yes = cheat;
            no = wait;

            // eslint-disable-next-line no-console
            console.log('Playing in normal mode.');
            // eslint-disable-next-line no-console
            console.log('Wanna switch to God mode? 😏');
        };

        normal();

        const yesGetter = () => { yes(); };
        const noGetter = () => { no(); };

        Object.defineProperties(window, {
            yes: { get: yesGetter },
            no: { get: noGetter },
            Yes: { get: yesGetter },
            No: { get: noGetter },
        });

        */


    }

    // Takes the stake for one spin. Returns false, and the reels stay still, when the
    // player cannot cover the bet.
    handleUseCoin() {
        const refuse = () => {
            this.showStatus('Not enough Strubles for that bet.');
            if (this.setAuto) this.setAuto(false);

            return false;
        };

        const stake = this.stake = Math.min(this.betAmount, window.Strubles.get());

        if (stake < 1) return refuse();

        const round = window.Strubles.stake('slots', stake);

        if (!round) return refuse();

        this.round = round;
        localStorage.spins = ++this.spins;
        this.refreshGameInfo();

        return true;
    }

    // Settles the spin with the multiple it paid (0 for a loss).
    handleGetPrice(multiplier) {
        const payout = Math.floor(this.stake * (multiplier || 0));

        if (this.round) window.Strubles.settle('slots', this.round, payout);

        this.round = null;
        this.showStatus(payout > 0 ? `You won ${ payout } Strubles!` : 'No win this spin.');
        this.refreshGameInfo();
    }

    // Sets the bet to a typed amount, kept between 1 and the balance.
    setBet(value) {
        const balance = Math.max(1, window.Strubles.get());
        const amount = Math.floor(Number(value));

        this.betAmount = Number.isFinite(amount) ? Math.min(balance, Math.max(1, amount)) : this.betAmount;
        localStorage.setItem(STAKE_KEY, this.betAmount);
        this.refreshGameInfo();
    }

    // The arrows step through the preset amounts.
    changeBet(step) {
        const next = step > 0
            ? STAKE_OPTIONS.find((p) => p > this.betAmount) ?? STAKE_OPTIONS[STAKE_OPTIONS.length - 1]
            : [...STAKE_OPTIONS].reverse().find((p) => p < this.betAmount) ?? STAKE_OPTIONS[0];

        this.setBet(next);
    }

    showStatus(text) {
        const el = this.betStatusElement;

        if (!el) return;

        el.textContent = text;
        clearTimeout(this.statusTimeoutID);
        this.statusTimeoutID = setTimeout(() => { el.textContent = ''; }, 2600);
    }

    refreshGameInfo() {
        const balance = window.Strubles.get();
        const padding = Math.max(String(balance).length, 5);

        if (this.balanceElement) this.balanceElement.innerText = `${ balance }`.padStart(padding, '0');
        if (this.spinsElement) this.spinsElement.innerText = `${ this.spins }`.padStart(5, '0');
        if (this.betValueElement && document.activeElement !== this.betValueElement) this.betValueElement.value = `${ this.betAmount }`;
    }

    initUI() {
        const { isFirstTime } = this;

        // Init/render the game info at the top:
        this.refreshGameInfo();

        // Bet controls. They are buttons, so clicking them does not spin the reels.
        document.querySelector(App.S_BET_MINUS).addEventListener('click', () => this.changeBet(-1));
        this.betValueElement.addEventListener('change', (e) => this.setBet(e.target.value));
        this.betValueElement.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
        this.betValueElement.addEventListener('click', (e) => e.stopPropagation());
        document.querySelector(App.S_BET_PLUS).addEventListener('click', () => this.changeBet(1));

        initSound();
        this.initAutoSpin();


        const playButtonElement = document.querySelector(App.S_PLAY);

        if (isFirstTime) {

            playButtonElement.onclick = () => {
                this.isFirstTime = localStorage.firstTime = false;

                playButtonElement.setAttribute('hidden', true);

                this.instructionsModal.close();

                document.activeElement.blur();

                this.slotMachine.start();
            };
        } else {
            playButtonElement.setAttribute('hidden', true);
        }

        // TODO: Pass params as options, except for root selector or some of the basic ones...:

        // Init/render instructions modal, which might be open straight away:
        this.instructionsModal = new Modal(
            App.S_INSTRUCTIONS_MODAL,
            App.S_INSTRUCTIONS_MODAL_BUTTON,
            'instructions',
            isFirstTime,
            isFirstTime,
            this.handleModalToggle,
        );

        // Init/render slot machine symbols:
        this.slotMachine = new SlotMachine(
            this.mainElement,
            this.handleUseCoin,
            this.handleGetPrice,
            5,
            SYMBOLS_RANDOM,
            isFirstTime,
        );

        // Init/render pay table and pay table modal, which is always closed in the beginning:
        this.payTable = new PayTable(SYMBOLS_RANDOM);

        // TODO: Should be disabled in the begining (or hide button):
        // TODO: Hide modals with hidden rather than is-open...
        // eslint-disable-next-line no-new
        new Modal(
            App.S_PAY_TABLE_MODAL,
            App.S_PAY_TABLE_MODAL_BUTTON,
            'pay-table',
            false,
            false,
            this.handleModalToggle,
        );
    }

    // AUTO: once the reels are running, a click is sent every second. That stops the next reel,
    // and when the last one stops the next click starts a new spin. Off when the player cannot cover a bet.
    initAutoSpin() {
        const button = document.querySelector(App.S_TOGGLE_AUTO);

        if (!button) return;

        const setAuto = (on) => {
            clearInterval(this.autoSpinTimerID);
            this.autoSpinTimerID = null;
            button.setAttribute('aria-pressed', String(on));

            if (on) {
                this.autoSpinTimerID = setInterval(() => {
                    if (this.slotMachine && !this.slotMachine.isPaused) this.slotMachine.handleClick();
                }, AUTO_SPIN_MS);
            }
        };

        this.setAuto = setAuto;

        button.addEventListener('click', () => {
            const on = button.getAttribute('aria-pressed') !== 'true';

            setAuto(on);
        });
    }

    handleModalToggle(isOpen, key) {
        if (!this.slotMachine || key.includes('-init')) return;

        if (isOpen) {
            this.slotMachine.pause();
        } else {
            this.slotMachine.resume();
        }
    }

}
